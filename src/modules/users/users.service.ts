import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { OrmService } from 'src/database/orm.service';
import { PasswordHash } from '../auth/password.hash';
import { RegisterDto } from '../auth/dto/register.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { CreateWithGoogle } from '../auth/interfaces/google.interface';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(
        private ormService: OrmService,
        @Inject(forwardRef(() => PasswordHash))
        private passwordHash: PasswordHash
    ){}

    async create(dto: RegisterDto|CreateUserDto): Promise<object | any> {
        const hashedPassword = await this.passwordHash.hash(dto.password)
        const user = await this.ormService.user.create({
            data: {
                name: dto.name,
                email: dto.email,
                password: hashedPassword,
            } 
        })
        if (!user) return null;
        return user;
    }
    async createWithGoogle(dto:CreateWithGoogle):Promise<User|null>{
        const user= await this.ormService.user.create({
            data:{
                name:dto.name,
                email:dto.email,
                provider:'google'
            }
        })
        if (!user) return null;
        return user;
    } 
    async findAll() {
        return await this.ormService.user.findMany({
            select: {
                name: true,
                email: true,
                created_at: true,
                updated_at: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });
    }

    async findOne(id: any) {
        const user =  await this.ormService.user.findUnique({
            where: {
                id: id
            },
        })
        if (!user) {
            throw new BadRequestException(`Record not found`)
        }  
        return user;
    }

    async update(id: number, dto: UpdateUserDto): Promise<any> {
        const user = await this.findOne(id)
        if (!user) {
            throw new BadRequestException(`Record not found`)
        }   
        return await this.ormService.user.update({
            where: {
                id: user.id,
            },
            data: {
                name: dto.name,
                email: dto.email
            },
        });
    }

    async remove(id: number) {
        const user = await this.findOne(id)
        if (!user) {
            throw new BadRequestException(`Record not found`)
        }
        return await this.ormService.user.delete({
            where: {
                id: id
            },
        })
    }

    async findByEmail(email: string): Promise<object|any> {
        const user = await this.ormService.user.findUnique({
            where: { 
                email: email,
            }
        })
        if (! user) {
            return null;
        }
        return user;
    }

    async createMany(query: any): Promise<any> {
        return await this.ormService.user.createMany(query);
    }

    async updateMany(query: any): Promise<any> {
        return await this.ormService.user.updateMany(query);
    }

    async deleteMany(query: any): Promise<any> {
        return await this.ormService.user.deleteMany(query);
    }
}
