import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { MediaService } from 'src/modules/media/media.service';

@Injectable()
export class SosService {
    selectfields = {
        id: true,
        reason: true,
        status: true,
        audio_url: true,
        location: true,
        trip: {
            select: {
                driver: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        picture: true,
                        email: true,
                    },
                },
                rider: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        picture: true,
                        email: true,
                    },
                },
            },
        },
        created_at: true,
        updated_at: true,
    };
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
        private readonly cloudinaryService: MediaService,
    ) {}
    async create(dto: any, audio?: Express.Multer.File) {
        const data = {
            trip_id: parseInt(dto.trip_id),
            reason: dto.reason,
            location: dto.location,
        };
        if (audio) {
            const { url } = await this.cloudinaryService.uploadMedia(
                audio,
                'sos-audios',
            );
            data['audio_url'] = url;
        }
        return this.ormService.sosReports.create({
            data,
        });
    }

    async findOne(id: number) {
        const report = await this.ormService.sosReports.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!report) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
    }

    async list(req: Request, query: any) {
        return this.paginationService.paginate(
            req,
            'sosReports',
            query,
            this.selectfields,
        );
    }

    async update(id: number, dto: any, audio?: Express.Multer.File) {
        await this.findOne(id);
        const data = {
            reason: dto.reason,
            trip_id: parseInt(dto.trip_id),
            status: dto.status,
            location: dto.location,
        };
        if (audio) {
            const { url } = await this.cloudinaryService.uploadMedia(
                audio,
                'sos-audios',
            );
            data['audio_url'] = url;
        }
        return this.ormService.sosReports.update({
            where: {
                id,
            },
            data,
        });
    }
}
