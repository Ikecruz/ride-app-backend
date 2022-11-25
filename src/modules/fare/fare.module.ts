import { Module } from '@nestjs/common';
import { FareController } from './controller/fare.controller';
import { PeakFareController } from './controller/peak-fare.controller';
import { FareService } from './services/fare.service';
import { PeakFareService } from './services/peak-fare.service';

@Module({
    controllers:[FareController,PeakFareController],
    providers:[FareService,PeakFareService]
})
export class FareModule {}
