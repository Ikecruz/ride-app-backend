import {
    Controller,
    Post,
    Body,
    UseInterceptors,
    Patch,
    Get,
    HttpException,
    HttpStatus,
    HttpCode,
    Delete,
} from '@nestjs/common';
import {
    Param,
    UploadedFiles,
} from '@nestjs/common/decorators/http/route-params.decorator';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';

import { CreateVehicleDto } from '../dto/create-vehicle.dto';
import { UpdateVehicleDto } from '../dto/update-vehicle.dto';
import { VehicleService } from '../services/vehicle.service';

@Controller('vehicles')
export class VehicleController {
    constructor(private readonly vehicleService: VehicleService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('browse-vehicles')
    list() {
        return this.vehicleService.list();
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions('create-vehicles')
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
    async create(
        @Body() createVehicleDto: CreateVehicleDto,
        @UploadedFiles() images,
    ) {
        if (images.length < 3) {
            throw new HttpException('Images not found', HttpStatus.BAD_REQUEST);
        }
        return this.vehicleService.create(createVehicleDto, images);
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('read-vehicles')
    find(@Param('id') id: string) {
        return this.vehicleService.findOne(+id);
    }

    @Patch()
    @HttpCode(HttpStatus.OK)
    @Permissions('update-vehicles')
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
        @Param('id') id: string,
        @Body() updateVehicleDto: UpdateVehicleDto,
        @UploadedFiles() images,
    ) {
        if (images.length < 3) {
            throw new HttpException('Images not found', HttpStatus.BAD_REQUEST);
        }
        return this.vehicleService.update(updateVehicleDto, +id, images);
    }

    @Delete()
    @HttpCode(HttpStatus.OK)
    @Permissions('delete-vehicles')
    delete(@Param('id') id: string) {
        return this.vehicleService.remove(+id);
    }
}
