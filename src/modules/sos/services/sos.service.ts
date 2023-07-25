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
    selectFields = {
        id: true,
        reason: true,
        status: true,
        audio_url: true,
        location: true,
        options_id: true,
        reporter_id: true,
        sos_options: true,
        trip: {
            select: {
                driver: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        picture: true,
                        email: true,
                        license: true,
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
                destination_coords:true,
                pickup_coords:true,
            },
        },
        other_option: true,
        created_at: true,
        updated_at: true,
    };
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
        private readonly cloudinaryService: MediaService,
        private readonly settingsService: SettingsService,
    ) {}

    // List SOS reports with pagination
    async list(req: Request, query: any) {
        return this.paginationService.paginate(
            req,
            'sosReport',
            query,
            this.selectFields,
        );
    }

    // Create an SOS report
    async create(
        dto: CreateSoSDto,
        reporter_id: number,
        audio?: Express.Multer.File,
    ) {
        await this.validateSosAllowed();

        const data = {
            trip_id: dto.trip_id,
            reason: dto.reason,
            location: dto.location,
            options_id: dto.options_id,
            reporter_id,
            other_option: dto.other_option,
            audio_url: audio
                ? await this.uploadAudioToCloudinary(audio)
                : undefined,
        };

        return this.ormService.sosReport.create({
            data,
            select: this.selectFields,
        });
    }

    // Find an SOS report by ID
    async findOne(id: number) {
        await this.validateSosAllowed();

        const report = await this.ormService.sosReport.findUnique({
            where: { id },
            select: this.selectFields,
        });

        if (!report) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }

        return report;
    }

    // Update an SOS report
    async update(id: number, dto: UpdateSoSDto, audio?: Express.Multer.File) {
        await this.validateSosAllowed();
        await this.findOne(id);

        const data = {
            reason: dto.reason,
            status: dto.status,
            location: dto.location,
            other_option: dto.other_option,
            audio_url: audio
                ? await this.uploadAudioToCloudinary(audio)
                : undefined,
        };

        return this.ormService.sosReport.update({
            where: { id },
            data,
            select: this.selectFields,
        });
    }

    // Upload audio to Cloudinary
    private async uploadAudioToCloudinary(
        audio: Express.Multer.File,
    ): Promise<string> {
        const { url } = await this.cloudinaryService.uploadMedia(
            audio,
            'sos-audios',
        );
        return url;
    }

    // Validate if SOS is allowed or throw an exception
    private async validateSosAllowed(): Promise<void> {
        const { value } = await this.settingsService.get('SOS_ACTIVE');
        const sosAllowed = value === 'true';
        if (!sosAllowed) {
            throw new HttpException('SOS disabled', HttpStatus.BAD_REQUEST);
        }
    }
}
