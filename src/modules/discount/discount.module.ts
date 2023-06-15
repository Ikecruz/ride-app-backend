import { Module } from '@nestjs/common';
import { DiscountService } from './services/discount.service';
import { DiscountController } from './controllers/discount.controller';
import { LocationModule } from '../location/location.module';
import { DiscountProgressService } from './services/discount-progress.service';
import { DiscountProgressController } from './controllers/discount-progress.controller';

@Module({
    imports: [LocationModule],
    providers: [DiscountService, DiscountProgressService],
    controllers: [DiscountController, DiscountProgressController],
    exports: [DiscountService],
})
export class DiscountModule {}
