import { Injectable, OnModuleInit } from '@nestjs/common';
import { DriverPromoService } from './driver-promo.service';
import { CronService } from 'src/modules/cron/services/cron.service';

@Injectable()
export class CompleteDriverPromoService implements OnModuleInit {
    constructor(
        private readonly driverPromoService: DriverPromoService,
        private readonly cronService: CronService,
    ) {}

    async onModuleInit() {
        this.cronService.addJob(
            'driver-promo-completion-job',
            '*/10 * * * *',
            () => this.driverPromoService.promoCompletionTime(),
            null,
            false,
        );
    }
}
