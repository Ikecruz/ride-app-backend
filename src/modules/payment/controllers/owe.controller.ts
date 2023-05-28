import { Controller, Get, Param } from '@nestjs/common';
import { OweService } from '../services/owe.service';

@Controller('owe')
export class OweController {
    constructor(private readonly oweService:OweService){}

        @Get("")
        async list(){
            return this.oweService.list()
        }

        @Get(":id")
        async findByDriver(@Param('id') id:string){
            return this.oweService.findOne(+id)
        }
    }

