import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Discount, DiscountProgress } from '@prisma/client';
import * as moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { UpdateProgressDto } from '../dto/update_progress.dto';

@Injectable()
export class DiscountProgressService {
    constructor(private readonly ormService: OrmService) {}

    async list(id: number) {
        const all = await this.ormService.discountProgress.findMany({
            where: {
                discount_id: id,
            },
            include: {
                discount: true,
                user: {
                    select: {
                        id: true,
                        picture: true,
                        first_name: true,
                        last_name: true,
                    },
                },
            },
        });
        return all;
    }

    async find(id: number, user_id: number, throws = true) {
        const one = await this.ormService.discountProgress.findFirst({
            where: {
                discount_id: id,
                user_id,
            },
            include: {
                discount: true,
                user: {
                    select: {
                        id: true,
                        picture: true,
                        first_name: true,
                        last_name: true,
                    },
                },
            },
        });

        if (!one) {
            if (!throws) return null;
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return one;
    }

    async update(id: number, user_id: number, dto: UpdateProgressDto) {
        await this.find(id, user_id);
        return await this.ormService.discountProgress.update({
            where: {
                user_id_discount_id: {
                    discount_id: id,
                    user_id,
                },
            },
            data: {
                first_offer_complete: dto.first_offer_complete,
                second_offer_paid: dto.second_offer_paid,
                last_offer_active: dto.last_offer_active,
                first_offer_trips: dto.first_offer_trips,
                last_offer_trips: dto.last_offer_trips,
            },
            include: {
                discount: true,
                user: {
                    select: {
                        picture: true,
                        first_name: true,
                        last_name: true,
                    },
                },
            },
        });
    }

    async updateLinks(id: number, user_id: number, dto: any) {
        await this.find(id, user_id);
        return this.ormService.discountProgress.update({
            where: {
                user_id_discount_id: {
                    discount_id: id,
                    user_id,
                },
            },
            data: {
                facebook_link: dto.facebook_link,
                instagram_link: dto.instagram_link,
                twitter_link: dto.twitter_link,
                linkedin_link: dto.linkedin_link,
            },
            include: {
                discount: true,
                user: {
                    select: {
                        picture: true,
                        id: true,
                        first_name: true,
                        last_name: true,
                    },
                },
            },
        });
    }
    async updateUse(discount_id: number, rider_id: number) {
        let progress: DiscountProgress & { discount: Discount } = null;
        progress = await this.find(discount_id, rider_id, false);
        if (!progress) {
            progress = await this.ormService.discountProgress.create({
                data: {
                    discount_id,
                    user_id: rider_id,
                },
                include: {
                    discount: true,
                    user: {
                        select: {
                            picture: true,
                            id: true,
                            first_name: true,
                            last_name: true,
                        },
                    },
                },
            });
        }

        if (
            progress.first_offer_trips <
            progress.discount.first_stage_no_of_trips
        ) {
            //console.log('here first');
            return await this.update(discount_id, rider_id, {
                first_offer_trips: progress.first_offer_trips + 1,
            });
        }
        if (
            progress.last_offer_trips < progress.discount.last_stage_no_of_trips
        ) {
            //console.log('here last');
            return await this.update(discount_id, rider_id, {
                last_offer_trips: progress.last_offer_trips + 1,
            });
        }
    }

    async checkUsability(discount_id: number, rider_id: number) {
        let progress = null;
        progress = await this.find(discount_id, rider_id, false);
        if (!progress) {
            progress = await this.ormService.discountProgress.create({
                data: {
                    discount_id,
                    user_id: rider_id,
                },
            });
        }
        if (
            progress.discount.is_active == false ||
            moment(progress.discount.end_date).isSameOrBefore(new Date())
        ) {
            return false;
        }
        if (
            progress.first_offer_complete == false &&
            progress.first_offer_trips >=
                progress.discount.first_stage_no_of_trips
        ) {
            console.log('first stage');
            return false;
        }
        if (
            progress.second_offer_paid == false ||
            progress.last_offer_trips >=
                progress.discount.last_stage_no_of_trips ||
            progress.last_offer_active == false
        ) {
            console.log('last stage');

            return false;
        }
        return true;
    }
}
