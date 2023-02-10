import {
    BadRequestException,
    HttpCode,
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
import { VehicleBrandService } from './vehicle-brand.service';

@Injectable()
export class VehicleService {
    constructor(
        private readonly ormService: OrmService,
        private readonly userService: UsersService,
        private readonly cloudinaryService: MediaService,
        private readonly vehicleBrandService: VehicleBrandService,
    ) {}

    async list() {
        return await this.ormService.vehicle.findMany({
            select: {
                id: true,
                vehicle_brand_id: true,
                model: true,
                color: true,
                frsc_number: true,
                user_id: true,
                images: true,
                vehicle_brand: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async create(dto: CreateVehicleDto, images: Array<Express.Multer.File>) {
        const brand = await this.vehicleBrandService.findOne(
            +dto.vehicle_brand_id,
        );
       await this.userService.findOne(+dto.user_id)
        if (!brand) {
            throw new HttpException(
                'Vehicle brand not found',
                HttpStatus.BAD_REQUEST,
            );
        }
        const uploadedImages = (
            await this.cloudinaryService.uploadManyImages(
                images,
                'images/vehicle',
            )
        ).map((val) => val.url);

        const info = await this.ormService.vehicle.create({
            data: {
                user_id: +dto.user_id,
                vehicle_brand_id: brand.id,
                color: dto.color,
                frsc_number: dto.frsc_number,
                model: dto.model,
                images: uploadedImages,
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
        if (vehicle.verification == Verification.verified) {
            throw new HttpException(
                'Vehicle can not be updated',
                HttpStatus.CONFLICT,
            );
        }
        let data = {
            vehicle_brand_id: dto.vehicle_brand_id,
            color: dto.color,
            frsc_number: dto.frsc_number,
            model: dto.model,
        };

        if (images.length) {
            const uploadedImages = await (
                await this.cloudinaryService.uploadManyImages(
                    images,
                    'images/vehicle',
                )
            ).map((val) => val.url);
            data['images'] = uploadedImages;
        }

        return await this.ormService.vehicle.update({
            where: {
                id: +id,
            },
            data: data,
        });
    }

    async findOne(id: number) {
        const vehicle = await this.ormService.vehicle.findUnique({
            where: {
                id: +id,
            },
        });

        if (!vehicle) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }

        return vehicle;
    }

    async findByUser(id: number) {
        const vehicle = await this.ormService.vehicle.findFirst({
            where: {
                user_id: +id,
            },
        });

        if (!vehicle) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }

        return vehicle;
    }

    async remove(id: number) {
        await this.findOne(id);
        return await this.ormService.vehicle.delete({
            where: {
                id: id,
            },
        });
    }
}
