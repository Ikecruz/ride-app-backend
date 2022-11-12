import {
    Controller,
    Post,
    Body,
    UseInterceptors,
    Patch,
    Get,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import {
    Req,
    UploadedFiles,
} from '@nestjs/common/decorators/http/route-params.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { plainToClass, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { diskStorage } from 'multer';

import { AddVehicleDto } from '../dto/add-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { VehicleService } from '../services/vehicle.service';

@Controller('vehicle')
export class VehicleController {
    constructor(private readonly vehicleService: VehicleService) {}

    @Post('add')
    @UseInterceptors(
        FilesInterceptor('images', 3, {
            storage: diskStorage({
                destination: './uploads',
                filename: (_req, _file, callback) => {
                    callback(null, 'photo' + Date.now() + '.png');
                },
            }),
        }),
    )
    async add(
        @Req() request,
        @Body() addVehicleDto: AddVehicleDto,
        @UploadedFiles()
        images,
    ) {
        if(images.length<3){
            throw new HttpException('Images not found',HttpStatus.BAD_REQUEST)
        }
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.vehicleService.create(addVehicleDto, sub, images);
    }

    @Patch('update')
    @UseInterceptors(
        FilesInterceptor('images', 3, {
            storage: diskStorage({
                destination: './uploads',
                filename: (_req, _file, callback) => {
                    callback(null, 'photo' + Date.now() + '.png');
                },
            }),
        }),
    )
    update(
        @Req() request,
        @Body() updateVehicleDto: UpdateVehicleDto,
        @UploadedFiles()
        images,
    ) {
        if(images.length<3){
            throw new HttpException('Images not found',HttpStatus.BAD_REQUEST)
        }
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.vehicleService.update(updateVehicleDto, sub, images);
    }
    @Get('all')
    getAll(@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.vehicleService.getAll(sub);
    }
}
