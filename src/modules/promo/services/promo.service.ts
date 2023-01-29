import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import * as moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { UpdatePromoDto } from '../dto/update-promo.dto';

@Injectable()
export class PromoService {
    model: string = 'promo';
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
    ) {}

    async list(query: any, request: Request) {
        return await this.paginationService.paginate(
            request,
            this.model,
            query,
            {
                code: true,
                amount: true,
                expiry: true,
                is_active: true,
                description: true,
                number_of_rides: true,
                payment_type: true,
                created_at: true,
                updated_at: true,
                city_id: true,
                city: {
                    select: {
                        id: true,
                        name: true,
                        state: {
                            select: {
                                id: true,
                                name: true,
                                country: {
                                    select: {
                                        id: true,
                                        name: true,
                                        currency: true,
                                        currency_symbol: true,
                                    },
                                },
                            },
                        },
                    },
                },
            },
        );
    }

    async create(dto: CreatePromoDto) {
        const promo = await this.ormService.promo.create({
            data: {
                code: dto.code,
                amount: dto.amount,
                city_id: dto.city_id,
                expiry: moment(dto.expiry).format(),
                is_active: dto.is_active,
                description: dto.description,
                number_of_rides: dto.number_of_rides,
                payment_type: dto.promo_payment_type,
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
                                        currency_symbol: true,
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
                is_active: dto.is_active,
                description: dto.description,
                number_of_rides: dto.number_of_rides,
                payment_type: dto.promo_payment_type,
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
