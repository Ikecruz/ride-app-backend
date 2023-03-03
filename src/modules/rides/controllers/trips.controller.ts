import { Controller, Get } from '@nestjs/common';
import { TripsService } from '../services/trips.service';

@Controller('trips')
export class TripsController {
    constructor(private readonly tripService:TripsService){}
    @Get('')
    async get(){
        return this.tripService.list()
    }
}
