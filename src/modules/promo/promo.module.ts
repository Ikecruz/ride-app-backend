import { Module } from '@nestjs/common';
import { DriverPromoController } from './controllers/driver-promo.controller';
import { PromoController } from './controllers/promo.controller';
import { DriverPromoService } from './services/driver-promo.service';
import { PromoService } from './services/promo.service';
import { CompleteDriverPromoService } from './services/complete-driver-promo.service';
import { CronModule } from '../cron/cron.module';
import { CronService } from '../cron/services/cron.service';

@Module({
    controllers: [PromoController, DriverPromoController],
    providers: [
        PromoService,
        DriverPromoService,
        CompleteDriverPromoService,
        CronService,
    ],
})
export class PromoModule {}
