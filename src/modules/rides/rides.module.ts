import { Module } from '@nestjs/common';
import { RidesService } from './services/rides.service';

@Module({
  providers: [RidesService]
})
export class RidesModule {}
