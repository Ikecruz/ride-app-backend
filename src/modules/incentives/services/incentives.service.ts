import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateIncentivesDto } from '../dto/create-incentives.dto';
import { UpdateIncentivesDto } from '../dto/update-incentives.dto';

@Injectable()
export class IncentivesService {
    constructor(private readonly ormService: OrmService) {}

    async getAll() {

        return await this.ormService.incentives.findMany({
            select: {
                id: true,
                name: true,
                description: true,
                duration: true,
                reward: true,
                rides: true,
                previous_tier_id: true,
                status: true,
                created_at: true,
                updated_at: true
            },
            orderBy: {
                created_at: 'asc'
            }
        })

    }



    async create(createIncentivesDto: CreateIncentivesDto) {


        // Finds Incentive with same name already exists
        const nameExist = await this.ormService.incentives.findFirst({
            where: {
                name: createIncentivesDto.name
            }
        })

        // Throws Http Exception if any is found
        if (nameExist) {
            throw new HttpException(
                "Incentive already exists",
                HttpStatus.CONFLICT
            )
        }


        // Finds Incentive with same previous_tier_id exists
        const incentiveWithPreviousIdExist = await this.ormService.incentives.findFirst({
            where: {
                previous_tier_id: createIncentivesDto.previous_tier_id
            }
        })

        // Throws Http Exception if any is found
        if (createIncentivesDto.previous_tier_id && incentiveWithPreviousIdExist) {
            throw new HttpException(
                "Incentive with previous tier id already exists",
                HttpStatus.CONFLICT
            )
        }


        // Finds Incentive with previous_tier_id as id and Throws Http Exception if none is found
        if (createIncentivesDto.previous_tier_id) {
            await this.findOne(createIncentivesDto.previous_tier_id, 'No Incentive with id found')
        }

        return await this.ormService.incentives.create({
            data: {
                name: createIncentivesDto.name,
                description: createIncentivesDto.description,
                duration: createIncentivesDto.duration,
                reward: createIncentivesDto.reward,
                rides: createIncentivesDto.rides,
                status: createIncentivesDto.status,
                previous_tier_id: createIncentivesDto.previous_tier_id
            }
        })

    }



    async findOne(id: number, message: string){
        const incentive = await this.ormService.incentives.findUnique({
            where: {
                id: id,
            },
        });

        if (!incentive) {
            throw new HttpException(
                message,
                HttpStatus.NOT_FOUND
            )
        }
        return incentive;
    }



    async remove(id: number) {
        await this.findOne(id, 'Record not found');

        return await this.ormService.incentives.delete({
            where: {
                id: id
            }
        })
    }



    async update(id: number, updateIncentivesDto: UpdateIncentivesDto) {
        await this.findOne(id, 'Record not found');

        
        // Finds Incentive with same name already exists
        const nameExist = await this.ormService.incentives.findFirst({
            where: {
                name: updateIncentivesDto.name,
                NOT: {
                    id: id
                }
            }
        })

        // Throws Http Exception if any is found
        if (nameExist) {
            throw new HttpException(
                "Incentive already exists",
                HttpStatus.CONFLICT
            )
        }


        // Finds Incentive with same previous_tier_id exists
        const incentiveWithPreviousIdExist = await this.ormService.incentives.findFirst({
            where: {
                previous_tier_id: updateIncentivesDto.previous_tier_id,
                NOT: {
                    id: id
                }
            }
        })

        // Throws Http Exception if any is found
        if (updateIncentivesDto.previous_tier_id && incentiveWithPreviousIdExist) {
            throw new HttpException(
                "Incentive with previous tier id already exists",
                HttpStatus.CONFLICT
            )
        }


        // Finds Incentive with previous_tier_id as id and Throws Http Exception if none is found
        if (updateIncentivesDto.previous_tier_id) {
            await this.findOne(updateIncentivesDto.previous_tier_id, 'No Incentive with id found')
        }

        const incentive = await this.ormService.incentives.update({
            where: {
                id: id,
            },
            data: {
                name: updateIncentivesDto.name,
                description: updateIncentivesDto.description,
                duration: updateIncentivesDto.duration,
                reward: updateIncentivesDto.reward,
                rides: updateIncentivesDto.rides,
                status: updateIncentivesDto.status,
                previous_tier_id: updateIncentivesDto.previous_tier_id
            },
        });

        return incentive;
    }

}
