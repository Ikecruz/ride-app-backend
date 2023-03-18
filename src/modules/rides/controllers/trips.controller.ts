import { Controller, Get, Query } from '@nestjs/common';
import { TripsService } from '../services/trips.service';

@Controller('trips')
export class TripsController {
    constructor(private readonly tripService: TripsService) {}
    @Get('')
    async get(@Query('type') type: 'request' | 'trips' = 'trips') {
        return this.tripService.list(type);
    }
}
