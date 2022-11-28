import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreatePromoDto } from '../dto/create-promo.dto';

@Injectable()
export class PromoService {
    constructor(private readonly ormService:OrmService){}
}
