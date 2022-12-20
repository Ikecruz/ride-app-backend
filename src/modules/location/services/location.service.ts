import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { OrmService } from "src/database/orm.service";
import { CreateLocationDto } from "../dtos/create-location.dto";

@Injectable()
export class LocationServices {
    constructor(private ormService: OrmService){}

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
}