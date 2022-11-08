import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { UsersService } from '../users/users.service';
import { AddVehicleDto } from './dto/add-vehicle.dto';


@Injectable()
export class VehicleService {
  constructor(private readonly ormService:OrmService,private readonly userService:UsersService,private readonly cloudinaryService:CloudinaryService){}
 async  create(dto:AddVehicleDto,userId:number,images:Array<Express.Multer.File>) {
  const user = await this.userService.findOne(userId)
  const img_urls = await (await (this.cloudinaryService.uploadManyImages(images))).map((val)=>val.url)
  console.log(img_urls);
  
    const info = await this.ormService.vehicle.create({
      data:{
        brand:dto.brand,
        color:dto.color,
        frsc_number:dto.frsc_number,
        model:dto.model,
        img_urls:img_urls,
        user_id:user.id
      }
    })
    return info
  }
  async  update(dto:AddVehicleDto,userId:number,images:Array<Express.Multer.File>) {
    const user = await this.userService.findOne(userId)
    const img_urls = await (await (this.cloudinaryService.uploadManyImages(images))).map((val)=>val.url)
    console.log(img_urls);
    
      // const info = await this.ormService.vehicle.update({where:{

      // // }})
      // return info
    }
}
