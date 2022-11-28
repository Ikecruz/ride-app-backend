import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { UpdatePromoDto } from '../dto/update-promo.dto';

@Injectable()
export class PromoService {
    constructor(private readonly ormService: OrmService) {}

    async add(dto: CreatePromoDto) {
        const promo = await this.ormService.promo.create({
            data: {
                code: dto.code,
                amount: dto.amount,
                city: dto.city,
                country: dto.country,
                expiry: moment(dto.expiry).format(),
                active: dto.active,
                description: dto.description || undefined,
                number_of_rides: dto.num_of_rides || undefined,
                payment_type: dto.promo_payment_type || undefined,
            },
        });
        return promo;
    }

    async list() {
        return this.ormService.promo.findMany();
    }
    async get(id: number) {
        const promo = await this.ormService.promo.findFirst({
            where: {
                id: id,
            },
        });
        if (!promo) {
            throw new HttpException('Promo not found', HttpStatus.NOT_FOUND);
        }
        return promo;
    }
    async getByCode(code:string){
        const promo =await this.ormService.promo.findFirst({
            where:{
                code
            }
        })
        if(!promo){
            throw new HttpException('Promo not found',HttpStatus.NOT_FOUND)
        }
    }
    async update(id: number, dto: UpdatePromoDto) {
        const promo = await this.ormService.promo.findFirst({
            where: {
                id: id,
            },
        });
        if (!promo) {
            throw new HttpException('Promo not found', HttpStatus.NOT_FOUND);
        }
        return await this.ormService.promo.update({
            where: {
                id,
            },
            data: {
                code: dto.code,
                amount: dto.amount,
                // city: dto.city,
                // country: dto.country,
                expiry: moment(dto.expiry).format(),
                active: dto.active,
                description: dto.description || undefined,
                number_of_rides: dto.num_of_rides || undefined,
                payment_type: dto.promo_payment_type || undefined,
            },
        });
    }
    async delete(id:number){
        const promo =await this.ormService.promo.findFirst({
            where:{
                id:id
            }
        })
        if(!promo){
            throw new HttpException('Promo not found',HttpStatus.NOT_FOUND)
        }
        return this.ormService.promo.delete({
            where:{id}
        })
    }
}
