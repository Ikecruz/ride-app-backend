import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
} from '@nestjs/common';
import { ActiveUsersDiscount, Discount, DiscountType, User } from '@prisma/client';
import { Request } from 'express';
import * as moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { LocationServices } from 'src/modules/location/services/location.service';
import { UsersService } from 'src/modules/users/users.service';
import { CheckPromoDto } from '../dto/check_promo.dto';
import { CreateDiscountDto } from '../dto/create_discount.dto';
import { UpdateDiscountDto } from '../dto/update_discount.dto';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { settings } from 'src/modules/settings/settings';
import { DiscountProgressService } from './discount-progress.service';

@Injectable()
export class DiscountService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
        private readonly paginationService: PaginationService,
        private readonly locationsService: LocationServices,
        private readonly settingsService: SettingsService,
        private readonly discountProgressService: DiscountProgressService,
    ) {}

    async create(dto: CreateDiscountDto): Promise<Discount> {
        if (
            moment(dto.end_date).isSameOrBefore(dto.start_date) ||
            moment(dto.end_date).isSameOrBefore(new Date())
        ) {
            throw new HttpException(
                'End date is too close to start data',
                HttpStatus.BAD_REQUEST,
            );
        }
        const waitTimeInWeeks = parseInt(
            (await this.settingsService.get('INACTIVE_USER_WAIT')).value,
        );
        const waitTimeInDate = moment()
            .subtract(waitTimeInWeeks, 'weeks')
            .toDate();
        const existingLocationIds = await this.locationsService.getExisting(
            dto.location_ids,
        );
        if (!existingLocationIds || existingLocationIds.length < 1) {
            throw new HttpException(
                'No available locations',
                HttpStatus.BAD_REQUEST,
            );
        }
        for (let i = 0; i < existingLocationIds.length; i++) {
            const isInUse = await this.locationInUse(
                existingLocationIds[i],
                dto.type,
            );
            console.log(isInUse);
            if (isInUse) {
                throw new HttpException(
                    'some selected location in use',
                    HttpStatus.BAD_REQUEST,
                );
            }
        }

        const discount = await this.ormService.discount.create({
            data: {
                name: dto.name,
                type: dto.type,
                start_date: moment(dto.start_date).toDate(),
                end_date: moment(dto.end_date).toDate(),
                is_active: dto.is_active,
                no_of_trips: dto.no_of_trips,
                percentage: dto.percentage,
                total: dto.total,
                first_stage_no_of_trips: dto.first_stage_no_of_trips,
                first_stage_total: dto.first_stage_total,
                first_stage_percentage: dto.first_stage_percentage,
                last_stage_no_of_trips: dto.last_stage_no_of_trips,
                last_stage_percentage: dto.last_stage_percentage,
                last_stage_total: dto.last_stage_total,
                second_offer_total: dto.second_offer_total,
                discount_locations: {
                    createMany: {
                        data: existingLocationIds.map((val) => {
                            return { location_id: val };
                        }),
                    },
                },
            },
        });
        switch (dto.type) {
            case 'active': {
                const activeUsers = (await this.usersService.findMany({
                    where: {
                        last_login: {
                            gte: waitTimeInDate,
                        },
                    },
                })) as User[];
                activeUsers.forEach(async (user) => {
                    await this.ormService.activeUsersDiscount.create({
                        data: {
                            discount_id: discount.id,
                            user_id: user.id,
                        },
                    });
                });
            }
            case 'inactive': {
                const activeUsers = (await this.usersService.findMany({
                    where: {
                        last_login: {
                            lte: waitTimeInDate,
                        },
                    },
                })) as User[];
                activeUsers.forEach(async (user) => {
                    await this.ormService.activeUsersDiscount.create({
                        data: {
                            discount_id: discount.id,
                            user_id: user.id,
                            type: 'inactive',
                        },
                    });
                });
            }
            // case 'dangerzone':{
            //     //NOTHING TO DO
            // }
            // case 'default':{
            //     //NOTHING TO DO
            // }
            // case 'event' : {
            //     //NOTHING TO DO
            // }
            // case 'location' : {
            //NOTHING TO DO
            // }
        }
        return discount;
    }

    async list(query: any, request: Request) {
        return this.paginationService.paginate(request, 'discount', query, {
            id: true,
            is_active: true,
            percentage: true,
            start_date: true,
            end_date: true,
            type: true,
            total: true,
            no_of_trips: true,
            users: true,
            created_at: true,
            discount_locations: {
                select: {
                    locations: true,
                },
            },
            updated_at: true,
        });
    }

    async find(id: number) {
        const discount = await this.ormService.discount.findFirst({
            where: {
                id,
            },
            select: {
                id: true,
                is_active: true,
                percentage: true,
                start_date: true,
                end_date: true,
                discount_locations: {
                    select: {
                        locations: true,
                    },
                },
                type: true,
                total: true,
                no_of_trips: true,
                users: true,
                created_at: true,
                updated_at: true,
            },
        });
        console.log(discount);

        if (!discount) {
            throw new BadRequestException('Record Not found');
        }
        return discount;
    }

    async delete(id: number) {
        await this.find(id);
        return this.ormService.discount.delete({
            where: {
                id,
            },
        });
    }

    async update(id: number, dto: UpdateDiscountDto) {
        const exist = await this.locationsService.getExisting(dto.location_ids);
        const tobeused = [];
        exist.forEach(async (id) => {
            const isInUse = await this.locationInUse(id, dto.type);
            if (!isInUse) {
                tobeused.push(id);
            }
        });
        await this.find(id);
        return this.ormService.discount.update({
            where: {
                id,
            },
            data: {
                type: dto.type,
                start_date: moment(dto.start_date).toDate(),
                end_date: moment(dto.end_date).toDate(),
                is_active: dto.is_active,
                no_of_trips: dto.no_of_trips,
                percentage: dto.percentage,
                total: dto.total,
                discount_locations: {
                    createMany: {
                        data: tobeused.map((val) => {
                            return { location_id: val };
                        }),
                    },
                },
            },
        });
    }

    async checkPromo(user_id: number, dto: CheckPromoDto) {
        const user = await this.usersService.findOne(user_id);
        const pickup = await this.locationsService.findByPoint(dto.pickup);
        const dropoff = await this.locationsService.findByPoint(
            dto.destination,
        );
        let active: ActiveUsersDiscount & {
                discount: Discount;
            },
            inactive: ActiveUsersDiscount & {
                discount: Discount;
            };
        if(pickup){
            active = await this.ormService.activeUsersDiscount.findFirst({
               where: {
                   user_id: user.id,
                   discount: {
                       is_active: true,
                       discount_locations: {
                           some: {
                               location_id: pickup.id,
                           },
                       },
                   },
               },
               include: {
                   discount: true,
               },
           });
            inactive = await this.ormService.activeUsersDiscount.findFirst(
               {
                   where: {
                       user_id: user.id,
                       discount: {
                           is_active: true,
                           discount_locations: {
                               some: {
                                   location_id: pickup.id,
                               },
                           },
                       },
                   },
                   include: {
                       discount: true,
                   },
               },
           );
        }
       
        let dangerzone_discount: Discount,
            event_discount: Discount,
            default_discount: Discount;

        if (pickup) {
            const discount = await this.ormService.discount.findFirst({
                where: {
                    discount_locations: {
                        some: {
                            location_id: pickup.id,
                        },
                    },
                    type: 'dangerzone',
                },
            });
            if (discount) {
                const isUsed = await this.ormService.discountUsers.findFirst({
                    where: {
                        user_id: user.id,
                        discount_id: discount.id,
                        count: {
                            gte: discount.no_of_trips,
                        },
                    },
                });
                if (!isUsed) dangerzone_discount = discount;
            }
        }
        if (dropoff) {
            const discount = await this.ormService.discount.findFirst({
                where: {
                    discount_locations: {
                        some: {
                            location_id: pickup.id,
                        },
                    },
                    type: 'event',
                },
            });
            if (discount) {
                const isUsed = await this.ormService.discountUsers.findFirst({
                    where: {
                        user_id: user.id,
                        discount_id: discount.id,
                        count: {
                            gte: discount.no_of_trips,
                        },
                    },
                });
                if (!isUsed) event_discount = discount;
            }
        }
        console.log(user.created_at);

        default_discount = await this.ormService.discount.findFirst({
            where: {
                type: 'default',
                discount_locations: {
                    some: {
                        location_id: pickup.id,
                    },
                },
                end_date: {
                    not: new Date(),
                },
            },
        });
        console.log(
            moment(default_discount.start_date).format('YYYY:MM:DD'),
            ' :Start Date',
        );
        console.log(
            moment(default_discount.end_date).format('YYYY:MM:DD'),
            ' :End Date',
        );
        console.log(
            moment(user.created_at).format('YYYY:MM:DD'),
            ' :User Date',
        );

        if (
            !moment(user.created_at).isBetween(
                default_discount.created_at,
                default_discount.end_date,
            )
        ) {
            console.log('here');

            default_discount = null;
        }

        const discount = default_discount
            ? default_discount
            : dangerzone_discount
            ? dangerzone_discount
            : event_discount
            ? event_discount
            : inactive
            ? inactive.discount
            : active
            ? active.discount
            : null;
        if (discount) {
            return discount;
        }
        throw new HttpException(
            'You dont have any discounts',
            HttpStatus.EXPECTATION_FAILED,
        );
    }

    async locationInUse(id: number, type: DiscountType) {
        const discount = await this.ormService.discount.findFirst({
            where: {
                type,
                discount_locations: {
                    some: {
                        location_id: id,
                    },
                },
            },
        });
        console.log(discount);

        if (!discount) {
            return false;
        }

        return true;
    }
    async updateUse(discount_id: number, rider_id: number) {
        const discount = await this.find(discount_id);
        if (discount) {
            if (discount.type == 'default') {
                return await this.discountProgressService.updateUse(
                    discount_id,
                    rider_id,
                );
            }
            return this.ormService.discountUsers.upsert({
                where: {
                    user_id_discount_id: {
                        discount_id,
                        user_id: rider_id,
                    },
                },
                create: {
                    discount_id,
                    user_id: rider_id,
                    count: 1,
                },
                update: {
                    count: discount.no_of_trips++,
                },
            });
        }
    }

    async checkUsability(id: number, rider_id: number, location_id: number) {
        const discount = await this.ormService.discount.findFirst({
            where: {
                id,
                discount_locations: {
                    some: {
                        location_id,
                    },
                },
            },
        });
        if (!discount) {
            return false;
        }
        if (discount.type == 'default') {
            return this.discountProgressService.checkUsability(id, rider_id);
        }
        const progress = await this.ormService.discountUsers.findFirst({
            where: {
                discount_id: id,
                user_id: rider_id,
            },
        });
        if (!progress) {
            return true;
        }
        if (progress.count >= discount.no_of_trips) {
            return false;
        }
        return true;
    }
}
