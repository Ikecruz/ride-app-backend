import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreateNightFareDto } from '../dto/create-night-fare.dto';
import {  updateNightFareDto } from '../dto/update-night-fare.dto';
import { NightFareService } from '../services/night-fare.service';

@Controller('nightfare')
export class NightFareController {
    constructor(private readonly nightFareService:NightFareService){}
    @Post()
    @Permissions('create-fares')
    @HttpCode(HttpStatus.CREATED)
    addNightFare(@Body() createNightFareDto:CreateNightFareDto){
        return this.nightFareService.add(createNightFareDto)
    }
    @Get('/:id')
    @Permissions('read-fares')
    @HttpCode(HttpStatus.OK)
    getNightFare(@Param('fare_id') id:string){
        return this.nightFareService.get(+id)
    }
    @Patch('/:id')
    @Permissions('update-fares')
    @HttpCode(HttpStatus.OK)
    updateNightFare(@Body() updateNightFareDto:updateNightFareDto,@Param('id') id:string){
        return this.nightFareService.update(+id,updateNightFareDto)
    }
    @Delete('/:id')
    @HttpCode(HttpStatus.OK)
    deleteNightFare(@Param('id') id:string){
        return this.nightFareService.delete(+id)
    }
}
