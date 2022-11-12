import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CloudinaryService } from '../../cloudinary/cloudinary.service';
import { UsersService } from '../../users/users.service';
import { AddLicenseDto } from '../dto/add-license.dto';
import { UpdateLicenseDto } from '../dto/update-license.dto';

@Injectable()
export class LicenseService {
    constructor(
        private readonly ormService: OrmService,
        private readonly userService: UsersService,
        private readonly cloudinaryService: CloudinaryService,
    ) {}
    async create(
        dto: AddLicenseDto,
        userId: number,
        images: Array<Express.Multer.File>,
    ) {
        const user = await this.userService.findOne(userId);
        const img_urls = await (
            await this.cloudinaryService.uploadManyImages(images,'images/vehicle')
        ).map((val) => val.url);
        console.log(img_urls);

        const info = await this.ormService.license.create({
            data: {
                user_id: user.id,
                license_number: dto.license_number,
                front_image_url:img_urls[0],
                back_image_url:img_urls[1],
            },
        });
        return info;
    }
    async update(
        dto: UpdateLicenseDto,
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
                'License cant be updated',
                HttpStatus.CONFLICT,
            );
        }
        const img_urls = await (
            await this.cloudinaryService.uploadManyImages(images,'images/license')
        ).map((val) => val.url);
        console.log(img_urls);

        const info = await this.ormService.license.update({
            where: {
                id: +dto.id,
            },
            data: {
                license_number: dto.license_number,
                front_image_url:img_urls[0],
                back_image_url:img_urls[1],
            },
        });
        return info;
    }
    async getAll(userId:number){
      const user = await this.userService.findOne(userId);
      const all = await this.ormService.license.findMany({
        where:{
          user_id:userId
        }
      })
      return all
    }
}
