import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateCancelReasonDto } from '../dto/create-cancel-reason.dto';
import { UpdateCancelReasonDto } from '../dto/update-cancel-reason.dto';

@Injectable()
export class CancelReasonService {
    constructor(private readonly ormService: OrmService){}

    async getAll() {
        return await this.ormService.cancelReason.findMany({
            orderBy: {
                created_at: 'desc'
            }
        })
    }

    async create(createCancelReasonDto: CreateCancelReasonDto) {
        const exists = await this.ormService.cancelReason.findFirst({
            where: {
                reason: createCancelReasonDto.reason,
                cancelled_by: createCancelReasonDto.cancelled_by
            }
        })
        if (exists) {
            throw new HttpException(
                'Reason already exists',
                HttpStatus.CONFLICT,
            );
        }
        return await this.ormService.cancelReason.create({
            data: {
                reason: createCancelReasonDto.reason,
                score: createCancelReasonDto.score,
                cancelled_by: createCancelReasonDto.cancelled_by,
                status: createCancelReasonDto.status
            },
        });
    }

    async findOne(id: number){
        const reason = await this.ormService.cancelReason.findUnique({
            where: {
                id: id,
            },
        });

        if (!reason) {
            throw new HttpException(
                'Record not found',
                HttpStatus.NOT_FOUND
            )
        }
        return reason;
    }

    async remove(id: number) {
        await this.findOne(id);

        return await this.ormService.cancelReason.delete({
            where: {
                id: id
            }
        })
    }

    async update(id: number, updateCancelReasonDto: UpdateCancelReasonDto) {
        await this.findOne(id);

        const exists = await this.ormService.cancelReason.findFirst({
            where: {
                reason: updateCancelReasonDto.reason,
                cancelled_by: updateCancelReasonDto.cancelled_by,
                NOT: {
                    id: id
                }
            }
        })

        if (updateCancelReasonDto.reason && exists) {
            throw new HttpException(
                'Reason already exists',
                HttpStatus.CONFLICT,
            );
        }

        const account = await this.ormService.cancelReason.update({
            where: {
                id: id,
            },
            data: {
                reason: updateCancelReasonDto.reason,
                status: updateCancelReasonDto.status,
                cancelled_by: updateCancelReasonDto.cancelled_by,
                score: updateCancelReasonDto.score
            },
        });
        return account;
    }
}
