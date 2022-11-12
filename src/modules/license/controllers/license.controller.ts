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
import { validate, ValidationError } from 'class-validator';
import { diskStorage } from 'multer';

import {AddLicenseDto } from '../dto/add-license.dto';
import {  UpdateLicenseDto } from '../dto/update-license.dto';
import { LicenseService } from '../services/license.service';

@Controller('license')
export class LicenseController {
    constructor(private readonly licenseService: LicenseService) {}

    @Post('add')
    @UseInterceptors(
        FilesInterceptor('images',2, {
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
        @Body() addVehicleDto: AddLicenseDto,
        @UploadedFiles()
        images,
    ) {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        if(images.length<2){
            throw new HttpException('Images not found',HttpStatus.BAD_REQUEST)
        }
        return this.licenseService.create(addVehicleDto, sub, images);
    }

    @Patch('update')
    @UseInterceptors(
        FilesInterceptor('images', 2, {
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
        @Body() updateVehicleDto: UpdateLicenseDto,
        @UploadedFiles()
        images,
    ) {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.licenseService.update(updateVehicleDto, sub, images);
    }
    @Get('all')
    getAll(@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.licenseService.getAll(sub);
    }
}
