import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreatePeakFareDto } from '../dto/create-peak-fare.dto';
import { PeakFareService } from '../services/peak-fare.service';

@Controller('peakfare')
export class PeakFareController {
    constructor(private readonly peakFareService: PeakFareService) {}
    @Post('')
    @Permissions('create-fares')
    @HttpCode(HttpStatus.CREATED)
    addPeakFare(@Body() createPeakFareDto: CreatePeakFareDto) {
        console.log("here");
        
        return this.peakFareService.add(createPeakFareDto);
    }

    @Get('/:fare_id')
    @Permissions('browse-fares')
    @HttpCode(HttpStatus.FOUND)
    getAllPeakFares(@Param('id') fare_id: string) {
        return this.peakFareService.get(+fare_id);
    }

    @Get('/:id')
    @Permissions('read-fares')
    @HttpCode(HttpStatus.FOUND)
    getAllPeak(@Param('id') id: string) {
        return this.peakFareService.getOne(+id);
    }
    @Delete('/:id')
    @Permissions('delete-fares')
    @HttpCode(HttpStatus.OK)
    deletePeak(@Param('id') id:string){
        return this.peakFareService.deleteOne(+id)
    }
}
