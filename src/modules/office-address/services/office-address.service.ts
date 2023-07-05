import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { domainToASCII } from 'node:url';
import { OrmService } from 'src/database/orm.service';
import { CreateOfficeAddressDto } from '../dto/create-office-address.dto';
import { PaginationService } from 'src/database/pagination.service';
import { Request } from 'express';
import { UpdateOfficeAddressDto } from '../dto/update-office-address.dto';

@Injectable()
export class OfficeAddressService {
    selectfields={
                address:true,
                city:true,
                city_id:true,
                created_at:true,
                updated_at:true,
                id:true,
                postal_code:true
            }
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
    ) {}
    async create(dto: CreateOfficeAddressDto) {
        const address = await this.ormService.address.create({
            data: {
                city_id: dto.city_id,
                address: dto.address,
                postal_code: dto.postal_code,
            },
            select:this.selectfields
        });
        return address;
    }

    async find(id: number) {
        const address = this.ormService.address.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!address) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return address;
    }

    async list(query: any, request: Request) {
        return await this.paginationService.paginate(
            request,
           "address",
            query,
            this.selectfields,
        );
    }
    async update(id:number,dto:UpdateOfficeAddressDto){
        await this.find(id)
        return await this.ormService.address.update({
            where:{
                id
            },
            data:dto
        })
    }

    async delete(id:number){
        await this.find(id)
        return await this.ormService.address.delete({
            where:{
                id
            }
        })
    }
}
