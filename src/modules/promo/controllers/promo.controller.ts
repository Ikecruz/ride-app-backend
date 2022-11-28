import { Controller } from '@nestjs/common';
import { PromoService } from '../services/promo.service';

@Controller('promo')
export class PromoController {
    constructor(private readonly promoService:PromoService){}
}
