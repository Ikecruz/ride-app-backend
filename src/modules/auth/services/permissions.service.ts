import { PaginationService } from './../../../database/pagination.service';
import { OrmService } from 'src/database/orm.service';
import { Injectable } from "@nestjs/common";

@Injectable()
export class PermissionsService {
    model:string = "permission"
constructor(private readonly paginationService:PaginationService){}

async list(query:any){
    return this.paginationService.paginate(this.model, query, {
        id: true,
        name: true,
        roles: {
            select: {
                role: true,
            },
        },
        created_at: true,
        updated_at: true
    })
}
}