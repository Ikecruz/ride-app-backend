import { Controller, Get, Param, Query } from '@nestjs/common';
import { TripsService } from '../services/trips.service';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';

@Controller('trips')
export class TripsController {
    constructor(private readonly tripService: TripsService) {}
    @Get('')
    async get(@Query('type') type: 'request' | 'trips' = 'trips') {
        return this.tripService.list(type);
    }
    @Get(':id')
    async getOne(@Param('id') id: string) {
        return this.tripService.find(+id);
    }

    @Get('unpaid')
    async getUnpaid(@AuthUser() user: User) {
        return this.tripService.findUnpaidTrips(user.id);
    }
}
