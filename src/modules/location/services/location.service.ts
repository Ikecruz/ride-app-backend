import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { OrmService } from "src/database/orm.service";
import { CreateLocationDto } from "../dtos/create-location.dto";
import { UpdateLocationDto } from "../dtos/update-location.dto";

@Injectable()
export class LocationServices {
    constructor(private ormService: OrmService){}

    async list(){
        return await this.ormService.location.findMany({
            select: {
                id: true,
                name: true,
                coordinates: true,
                is_active: true,
                created_at: true,
                updated_at: true
            },
            orderBy: {
                created_at:'asc'
            }
        })
    }

    async create (createLocationDto: CreateLocationDto) {
        const nameExist = await this.ormService.location.findFirst({
            where: {
                name: createLocationDto.name
            }
        })

        if (nameExist){
            throw new HttpException(
                'Location already exists',
                HttpStatus.CONFLICT
            )
        }

        return await this.ormService.location.create({
            data: {
                name: createLocationDto.name,
                coordinates: <Prisma.JsonArray><unknown>createLocationDto.coordinates,
                is_active: createLocationDto.is_active
            }
        })
    }

    async findOne (id: number) {

        const location = await this.ormService.location.findUnique({
            where: {
                id: id
            }
        })

        if (!location) {
            throw new HttpException(
                'Record not found',
                HttpStatus.NOT_FOUND
            )
        }

        return location

    }

    async update (id: number, updateLocationDto: UpdateLocationDto) {

        await this.findOne(id)

        if (updateLocationDto.name) {
            const nameExist = await this.ormService.location.findFirst({
                where: {
                    name: updateLocationDto.name,
                    NOT: {
                        id: id
                    }
                }
            })
    
            if (nameExist){
                throw new HttpException(
                    'Location already exists',
                    HttpStatus.CONFLICT
                )
            }
        }

        return await this.ormService.location.update({
            where: {
                id: id
            },
            data: {
                name: updateLocationDto.name,
                coordinates: <Prisma.JsonArray><unknown>updateLocationDto.coordinates,
                is_active: updateLocationDto.is_active
            }
        })

    }

    async remove (id: number) {

        await this.findOne(id)

        return await this.ormService.location.delete({
            where: {
                id: id
            }
        })

    }
}