import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import {
    PaginationQueryParams,
    PaginationResultInterface,
} from 'src/interfaces/pagination.interface';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { OrmService } from './orm.service';
import { isIn } from 'class-validator';

@Injectable()
export class PaginationService {
    constructor(
        private settingsService: SettingsService,
        private ormService: OrmService,
        private readonly configService: ConfigService,
    ) {}

    private preparePaginationQuery(
        query: any,
        select: any,
    ): PaginationQueryParams {
        // Destructure query object
        const {
            next_cursor = null,
            sort = 'created_at,desc',
            direction = 'next',
            ...params
        } = query;

        Object.keys(params).forEach((val)=>{
            if(!isNaN(params[val])) {
                params[val] = Number(params[val])
            }

            if (isIn(params[val], ["true", "false"])) {
                params[val] = params[val] === 'true' ? true : false
            }
        })

        // Split sort string into key and value
        const [key, value] = sort.split(',');

        // Validate value of sort
        if (!['desc', 'asc'].includes(value)) {
            throw new HttpException(
                `Invalid sort value: ${value}. Allowed values are 'asc' and 'desc'.`,
                HttpStatus.BAD_REQUEST,
            );
        }

        // Validate key of sort
        if (!select.hasOwnProperty(key)) {
            throw new HttpException(
                `Invalid sort key: ${key}.`,
                HttpStatus.BAD_REQUEST,
            );
        }

        // Validate direction
        if (!['next', 'previous'].includes(direction)) {
            throw new HttpException(
                `Invalid direction: ${direction}. Allowed values are 'next' and 'previous'.`,
                HttpStatus.BAD_REQUEST,
            );
        }

        // Create orderBy object
        const orderBy = { [key]: value };

        // Return pagination query parameters
        return {
            nextCursor: next_cursor,
            sort: orderBy,
            direction,
            filter: params,
        };
    }

    async paginate(
        request: Request,
        model: string,
        query: any,
        select: any,
    ): Promise<PaginationResultInterface> {
        // Prepare pagination query parameters
        const params: PaginationQueryParams = this.preparePaginationQuery(
            query,
            select,
        );
        const { nextCursor, filter, sort, direction } = params;

        // Get page size setting
        const pageSizeSetting = await this.settingsService.get('PAGE_SIZE');
        let recordsToTake = Math.abs(Number(pageSizeSetting.value));

        // Initialize cursor data
        let cursorData: any;

        // If next cursor is provided
        if (nextCursor) {
            cursorData = this.decodeCursor(nextCursor);
        } else {
            // If next cursor is not provided, count total records
            const recordsCount = await this.ormService[model].count({
                where: filter,
                orderBy: sort,
            });
            cursorData = {
                recordsCount,
                cursor: null,
                pageCount: 0,
            };
        }

        let rows: any[];
        let skip = 1;
        // If cursor is not null
        if (cursorData.cursor !== null) {
            // If direction is 'previous'
            if (direction == 'previous' && cursorData.pageCount !== 0) {
                recordsToTake = -Math.abs(Number(pageSizeSetting.value));
                skip = 0;
            }
            rows = await this.ormService[model].findMany({
                where: filter,
                skip,
                take: recordsToTake,
                cursor: {
                    id: cursorData.cursor,
                },
                orderBy: sort,
                select,
            });
        } else {
            // If cursor is null
            rows = await this.ormService[model].findMany({
                where: filter,
                take: recordsToTake,
                orderBy: sort,
                select,
            });
        }

        // If no rows are returned
        if (!rows.length) {
            return {
                data: rows,
                next_page: null,
                previous_page: null,
                total_records: 0,
                next_cursor: null,
                page_count: 0,
                page_size: 0,
            };
        }

        // Encode cursor
        let encodedCursor = null;

        // Create URLs for next and previous pages
        let nextPage = null;
        let previousPage = null;
        if (cursorData.recordsCount > Number(pageSizeSetting.value)) {
            // Update cursor data
            const lastItem = Object.values(rows).pop();
            cursorData.cursor = lastItem.id;
            cursorData.pageCount = cursorData.pageCount + 1;
            encodedCursor = this.encodeCursor(cursorData);

            if (
                Number(pageSizeSetting.value) * cursorData.pageCount <
                cursorData.recordsCount
            ) {
                nextPage = new URL(
                    request.originalUrl,
                    this.configService.get('app.full_url'),
                );
                nextPage.searchParams.append('next_cursor', encodedCursor);
                nextPage.searchParams.append('direction', 'next');
                nextPage.toString();
            }

            previousPage = new URL(
                request.originalUrl,
                this.configService.get('app.full_url'),
            );
            previousPage.searchParams.append('next_cursor', encodedCursor);
            previousPage.searchParams.append('direction', 'previous');
            previousPage.toString();
        }

        // Return pagination result
        return {
            data: rows,
            next_page: nextPage,
            previous_page: previousPage,
            total_records: cursorData.recordsCount,
            next_cursor: encodedCursor,
            page_count: cursorData.pageCount,
            page_size: Math.abs(Number(pageSizeSetting.value)),
        };
    }

    private decodeCursor(cursor: string) {
        return JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
    }

    private encodeCursor(cursor: object) {
        return Buffer.from(JSON.stringify(cursor)).toString('base64');
    }
}
