import { BadRequestException, ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import * as moment from "moment";
import { OrmService } from "src/database/orm.service";
import { CreateDriverPromoDto } from "../dto/create-driver-promo.dto";
import { UpdateDriverPromoDto } from "../dto/update-driver-promo.dto";

@Injectable()
export class DriverPromoService {

    constructor(
        private readonly ormService: OrmService
    ) { }

    async list() {
        return this.cleanLocation(await this.ormService.driverPromo.findMany({
            include: {
                LocationDriverPromo: {
                    select: {
                        location: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        }))
    }

    async create(dto: CreateDriverPromoDto) {

        if (moment(dto.expires_at).isSameOrBefore(moment())) {
            throw new BadRequestException('Expiry must be greater than today');
        }

        const promoExists = await this.ormService.driverPromo.findFirst({
            where: {
                name: dto.name
            }
        })

        if (promoExists) {
            throw new ConflictException('Driver promo already exists')
        }

        const newPromo = await this.ormService.driverPromo.create({
            data: {
                name: dto.name,
                acceptance_rate: dto.acceptance_rate,
                cancellation_rate: dto.cancellation_rate,
                driver_score: dto.driver_score,
                online_hours: dto.online_hours,
                expires_at: moment(dto.expires_at).format(),
                trips: dto.trips,
                car_types: dto.car_types,
                is_active: dto.is_active
            }
        })

        const locationDriverPromo = dto.location_ids.map(location_id => {
            return {
                driver_promo_id: newPromo.id,
                location_id: location_id
            }
        })

        await this.ormService.locationDriverPromo.createMany({
            data: locationDriverPromo
        })

        /* Returning the updated record. */
        return this.cleanLocation(await this.ormService.driverPromo.findFirst({
            where: {
                id: newPromo.id
            },
            include: {
                LocationDriverPromo: {
                    select: {
                        location: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        }))

    }

    async findOne(id: number) {
        const promo = await this.ormService.driverPromo.findFirst({
            where: {
                id
            },
            include: {
                LocationDriverPromo: {
                    select: {
                        location: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        })

        if (!promo) {
            throw new NotFoundException("Record not found")
        }

        return this.cleanLocation(promo)
    }

    async update(id: number, dto: UpdateDriverPromoDto) {

        await this.findOne(id)

        if (dto.expires_at && moment(dto.expires_at).isSameOrBefore(moment())) {
            throw new BadRequestException('Expiry must be greater than today');
        }

        const promoExists = await this.ormService.driverPromo.findFirst({
            where: {
                name: dto.name,
                NOT: {
                    id
                }
            },
        })

        if (promoExists) {
            throw new ConflictException('Driver promo already exists')
        }

        await this.ormService.driverPromo.update({
            where: { id },
            data: {
                name: dto.name,
                acceptance_rate: dto.acceptance_rate,
                cancellation_rate: dto.cancellation_rate,
                driver_score: dto.driver_score,
                online_hours: dto.online_hours,
                expires_at: moment(dto.expires_at).format(),
                trips: dto.trips,
                car_types: dto.car_types,
                is_active: dto.is_active
            }
        })

        /* Deleting all the location_driver_promo records and then creating new ones. If new locations id are sent */
        if (dto.location_ids && dto.location_ids.length > 0) {

            await this.ormService.locationDriverPromo.deleteMany({
                where: {
                    driver_promo_id: id,
                }
            })

            const locationDriverPromo = dto.location_ids.map(location_id => {
                return {
                    driver_promo_id: id,
                    location_id: location_id
                }
            })

            await this.ormService.locationDriverPromo.createMany({
                data: locationDriverPromo
            })

        }

        /* Returning the updated record. */
        return this.cleanLocation(await this.ormService.driverPromo.findFirst({
            where: {
                id
            },
            include: {
                LocationDriverPromo: {
                    select: {
                        location: {
                            select: {
                                name: true
                            }
                        }
                    }
                }
            }
        }))

    }

    async remove (id: number) {

        await this.findOne(id)

        return this.ormService.driverPromo.delete({
            where: { id }
        })

    }

    /**
     * It takes an array of objects or a single object and returns the same object(s) with a new
     * property called locations that contains an array of strings
     * @param {T} promos - T - This is the parameter that will be passed in. It can be an array of
     * objects or a single object.
     * @returns An array of Promos with the locations cleaned up.
     */
    async cleanLocation<T extends Array<T> | Record<string, any>>(promos: T) {
        if (Array.isArray(promos)) {
            return promos.map(promo => {
                promo.locations = promo.LocationDriverPromo.map(promo_location => {
                    return promo_location.location.name
                })

                delete promo.LocationDriverPromo

                return promo
            })

        }

        promos.locations = promos.LocationDriverPromo.map(promo_location => {
            return promo_location.location.name
        })

        delete promos.LocationDriverPromo

        return promos

    }

}