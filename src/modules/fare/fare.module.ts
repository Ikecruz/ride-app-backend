import { Module } from '@nestjs/common';
import { FareController } from './controller/fare.controller';
import { NightFareController } from './controller/night-fare.controller';
import { PeakFareController } from './controller/peak-fare.controller';
import { FareService } from './services/fare.service';
import { NightFareService } from './services/night-fare.service';
import { PeakFareService } from './services/peak-fare.service';

@Module({
    controllers: [FareController, NightFareController, PeakFareController],
    providers: [FareService, NightFareService, PeakFareService],
})
export class FareModule {}
