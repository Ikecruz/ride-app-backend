import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { UsersService } from '../../users/users.service';
import { AddVehicleDto } from '../dto/add-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';

@Injectable()
export class VehicleService {
    constructor(
        private readonly ormService: OrmService,
        private readonly userService: UsersService,
        private readonly cloudinaryService: CloudinaryService,
    ) {}
    async create(
        dto: AddVehicleDto,
        userId: number,
        images: Array<Express.Multer.File>,
    ) {
        const user = await this.userService.findOne(userId);
        const img_urls = await (
            await this.cloudinaryService.uploadManyImages(images,'images/vehicle')
        ).map((val) => val.url);
        console.log(img_urls);

        const info = await this.ormService.vehicle.create({
            data: {
                user_id: user.id,
                brand: dto.brand,
                color: dto.color,
                frsc_number: dto.frsc_number,
                model: dto.model,
                img_urls,
            },
        });
        return info;
    }
    async update(
        dto: UpdateVehicleDto,
        userId: number,
        images: Array<Express.Multer.File>,
    ) {
        const user = await this.userService.findOne(userId);
        const vehicle = await this.ormService.vehicle.findFirst({
            where: {
                id: +dto.id,
                user_id: user.id,
            },
        });
        if (vehicle && vehicle.verified == 'verified') {
            throw new HttpException(
                'Vehicle cant be updated',
                HttpStatus.CONFLICT,
            );
        }
        const img_urls = await (
            await this.cloudinaryService.uploadManyImages(images,'images/vehicle')
        ).map((val) => val.url);
        console.log(img_urls);

        const info = await this.ormService.vehicle.update({
            where: {
                id: +dto.id,
            },
            data: {
                brand: dto.brand,
                color: dto.color,
                frsc_number: dto.frsc_number,
                model: dto.model,
                img_urls,
            },
        });
        return info;
    }
    async getAll(userId:number){
      const user = await this.userService.findOne(userId);
      const all = await this.ormService.vehicle.findMany({
        where:{
          user_id:userId
        }
      })
      return all
    }
}
