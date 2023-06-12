import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { MediaService } from 'src/modules/media/media.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { CreateSoSDto } from '../dto/create-sos.dto';
import { UpdateSoSDto } from '../dto/update-sos.dto';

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
        private readonly settingsService: SettingsService,
    ) {}
    async create(dto: CreateSoSDto, audio?: Express.Multer.File) {
        const { key, value } = await this.settingsService.get('SOS_ACTIVE');
        const sosallowed = value == 'true';
        if (!sosallowed) {
            throw new HttpException('SOS disabled', HttpStatus.BAD_REQUEST);
        }
        const data = {
            trip_id: dto.trip_id,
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
        const { key, value } = await this.settingsService.get('SOS_ACTIVE');
        const sosallowed = value == 'true';
        if (!sosallowed) {
            throw new HttpException('SOS disabled', HttpStatus.BAD_REQUEST);
        }
        const report = await this.ormService.sosReports.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!report) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return report;
    }

    async list(req: Request, query: any) {
        const { key, value } = await this.settingsService.get('SOS_ACTIVE');
        const sosallowed = value == 'true';
        if (!sosallowed) {
            throw new HttpException('SOS disabled', HttpStatus.BAD_REQUEST);
        }
        return this.paginationService.paginate(
            req,
            'sosReports',
            query,
            this.selectfields,
        );
    }

    async update(id: number, dto: UpdateSoSDto, audio?: Express.Multer.File) {
        const { key, value } = await this.settingsService.get('SOS_ACTIVE');
        const sosallowed = value == 'true';
        if (!sosallowed) {
            throw new HttpException('SOS disabled', HttpStatus.BAD_REQUEST);
        }
        await this.findOne(id);
        const data = {
            reason: dto.reason,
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
