import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PaginationQueryParams, PaginationResultInterface } from "src/interfaces/pagination.interface";
import { SettingsService } from "src/modules/settings/services/settings.service";
import { OrmService } from "./orm.service";

@Injectable()
export class PaginationService {
    constructor(
        private settingsService: SettingsService,
        private ormService: OrmService,
        private readonly configService: ConfigService
    ) {}

    private prepareQueryParameters(query: any, select: any): PaginationQueryParams {
        let { next_cursor = null, sort = "created_at,desc", direction = "next", ...params } = query;

        const [key, value] = sort.split(",")


        if (! ["desc", "asc"].includes(value)) {
            throw new HttpException(`sort param ${value} is not recognized`, HttpStatus.BAD_REQUEST);
        }

        if (!select.hasOwnProperty(key)) {
            throw new HttpException(`sort key ${key} is not recognized`, HttpStatus.BAD_REQUEST);
        }

        if (![ "next", "previous" ].includes(direction)) {
            throw new HttpException(`${direction} is not recognized. allowed valuea are: next, previous`, HttpStatus.BAD_REQUEST);
        }

        const orderBy = new Object()
        orderBy[key] = value

        return {
            nextCursor: next_cursor, sort: orderBy, direction, filter: params
        }
    }

    async paginate(model: string, query: any, select: any): Promise<PaginationResultInterface> {
        const params: PaginationQueryParams  = this.prepareQueryParameters(query, select)
        const pageSizeSetting = await this.settingsService.get("PAGE_SIZE")
        const { nextCursor , filter, sort, direction } = params;

        let cursorData: any;
        let rows: any[];
        let recordsTotake: number;
        let skip: number = 1
        recordsTotake = Math.abs(Number(pageSizeSetting.value))

        if (nextCursor) {
            cursorData = this.decodeCursor(nextCursor);
        } else {
            const recordCount = await this.ormService[ model ].count({
                where: filter,
                orderBy: sort
            })
            cursorData = {
                recordsCount: recordCount,
                cursor: null,
                pageCount: 0
            }
        }

        if (cursorData.cursor !== null) {
            if (direction == 'previous') {
                recordsTotake = -Math.abs(Number(pageSizeSetting.value))
                skip = 0;
            }
            console.log(recordsTotake)
            rows = await this.ormService[ model ].findMany({
                where: filter,
                skip,
                take: recordsTotake,
                cursor: {
                    id: cursorData.cursor
                },
                orderBy: sort,
                select
            })
        } else {
            rows = await this.ormService[ model ].findMany({
                where: filter,
                take: recordsTotake,
                orderBy: sort,
                select
            })

        }
        if (!rows.length) {
            return {
                data: rows,
                next_page: null,
                previous_page: null,
                total_records: 0,
                next_cursor: null,
                page_count: 0,
                page_size:0
            }
        }
        const lastItem = Object.values(rows).pop()
        cursorData.cursor = lastItem.id
        cursorData.pageCount = cursorData.pageCount + 1

        // compute the new cursor
        const encodedCursor = this.encodeCursor(cursorData);

        const nextPage = new URL(this.configService.get('app.url'));
        nextPage.searchParams.append('next_cursor', encodedCursor)
        nextPage.searchParams.append('direction', 'next')

        const previousPage = new URL(this.configService.get('app.url'));
        previousPage.searchParams.append('next_cursor', encodedCursor)
        previousPage.searchParams.append('direction', 'previous')

        return {
            data: rows,
            next_page: nextPage.toString(),
            previous_page: previousPage.toString(),
            total_records: cursorData.recordsCount,
            next_cursor: encodedCursor,
            page_count: cursorData.pageCount,
            page_size: Math.abs(Number(pageSizeSetting.value))
        }
    }

    private decodeCursor(cursor: string) {
        return JSON.parse(Buffer.from(cursor, 'base64').toString('utf8'));
    }

    private encodeCursor(cursor: object) {
        return Buffer.from(JSON.stringify(cursor)).toString('base64');
    }
}
