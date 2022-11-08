import {
    Controller,
    Post,
    Body,
    UseInterceptors,
    ParseFilePipe,
    MaxFileSizeValidator,
    FileTypeValidator,
} from '@nestjs/common';
import {
    Req,
    UploadedFile,
    UploadedFiles,
} from '@nestjs/common/decorators/http/route-params.decorator';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { AddVehicleDto } from './dto/add-vehicle.dto';
import { VehicleService } from './vehicle.service';

@Controller('vehicle')
export class VehicleController {
    constructor(private readonly vehicleService: VehicleService) {}

    @Post('add')
    @UseInterceptors(
        FilesInterceptor('images', 3,{
            storage: diskStorage({
                destination: './uploads',
                filename:(req, file, callback)=>{
                callback(null,'photo'+Date.now()+'.png')
                },
            }),
        }),
    )
    add(
        @Req() request,
        @Body() addVehicleDto: AddVehicleDto,
        @UploadedFiles(
        )
        images,
    ) {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
      return this.vehicleService.create(addVehicleDto,sub,images)
    }
}
