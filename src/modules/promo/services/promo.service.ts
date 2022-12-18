import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { UpdatePromoDto } from '../dto/update-promo.dto';

@Injectable()
export class PromoService {
    constructor(private readonly ormService: OrmService) {}
    async list() {
        return this.ormService.promo.findMany();
    }

    async create(dto: CreatePromoDto) {
        const promo = await this.ormService.promo.create({
            data: {
                code: dto.code,
                amount: dto.amount,
                city_id: dto.city_id,
                expiry: moment(dto.expiry).format(),
                active: dto.active,
                description: dto.description || undefined,
                number_of_rides: dto.number_of_rides || undefined,
                payment_type: dto.promo_payment_type || undefined,
            },
        });
        return promo;
    }

    async find(id: number) {
        const promo = await this.ormService.promo.findUnique({
            where: {
                id: id,
            },
            include: {
                city: {
                    select: {
                        id: true,
                        longitude: true,
                        latitude: true,
                        name: true,
                        state: {
                            select: {
                                id: true,
                                name: true,
                                latitude: true,
                                longitude: true,
                                country: {
                                    select: {
                                        name: true,
                                        currency: true,
                                        latitude: true,
                                        longitude: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        });
        if (!promo) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return promo;
    }

    async findByCode(code: string) {
        const promo = await this.ormService.promo.findUnique({
            where: {
                code,
            },
        });
        if (!promo) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return promo;
    }

    async update(id: number, dto: UpdatePromoDto) {
        await this.find(id);
        return await this.ormService.promo.update({
            where: {
                id,
            },
            data: {
                code: dto.code,
                amount: dto.amount,
                city_id: dto.city_id,
                expiry: moment(dto.expiry).format(),
                active: dto.active,
                description: dto.description || undefined,
                number_of_rides: dto.number_of_rides || undefined,
                payment_type: dto.promo_payment_type || undefined,
            },
        });
    }

    async remove(id: number) {
        await this.find(id);
        return this.ormService.promo.delete({
            where: {
                id,
            },
        });
    }
}
