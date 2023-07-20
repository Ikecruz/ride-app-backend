import { Module } from '@nestjs/common';
import { StatsController } from './controllers/stats.controller';
import { StatsService } from './services/stats.service';
import { PaymentModule } from '../payment/payment.module';

@Module({
    imports:[PaymentModule],
    providers: [StatsService],
    controllers: [StatsController],
})
export class StatsModule {}
