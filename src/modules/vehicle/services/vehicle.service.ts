import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
} from '@nestjs/common';
import { Verification } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { MediaService } from '../../media/media.service';
import { UsersService } from '../../users/users.service';
import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
    constructor(
        private readonly ormService: OrmService,
        private readonly userService: UsersService,
        private readonly cloudinaryService: MediaService,
    ) {}

    async list() {
        return await this.ormService.vehicle.findMany({
            select: {
                id: true,
                brand: true,
                model: true,
                color: true,
                frsc_number: true,
                user: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async create(dto: CreateVehicleDto, images: Array<Express.Multer.File>) {
        const uploadedImages = (
            await this.cloudinaryService.uploadManyImages(
                images,
                'images/vehicle',
            )
        ).map((val) => val.url);
        console.log(uploadedImages);

        const info = await this.ormService.vehicle.create({
            data: {
                user_id: dto.user_id,
                brand: dto.brand,
                color: dto.color,
                frsc_number: dto.frsc_number,
                model: dto.model,
                // uploadedImages,
            },
        });
        return info;
    }
    async update(
        dto: UpdateVehicleDto,
        id: number,
        images: Array<Express.Multer.File>,
    ) {
        const vehicle = await this.findOne(id);
        if (vehicle && vehicle.verification == Verification.verified) {
            throw new HttpException(
                'Vehicle can not be updated',
                HttpStatus.CONFLICT,
            );
        }
        const uploadedImages = await (
            await this.cloudinaryService.uploadManyImages(
                images,
                'images/vehicle',
            )
        ).map((val) => val.url);
        console.log(uploadedImages);

        return await this.ormService.vehicle.update({
            where: {
                id: +dto.id,
            },
            data: {
                brand: dto.brand,
                color: dto.color,
                frsc_number: dto.frsc_number,
                model: dto.model,
                // uploadedImages,
            },
        });
    }

    async findOne(id: number) {
        return await this.ormService.vehicle.findUnique({
            where: {
                id: id,
            },
        });
    }

    async remove(id: number) {
        const vehicle = await this.findOne(id);
        if (!vehicle) {
            throw new BadRequestException(`Record not found`);
        }
        return await this.ormService.vehicle.delete({
            where: {
                id: id,
            },
        });
    }
}
