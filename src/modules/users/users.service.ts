import {
    BadRequestException,
    forwardRef,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
} from '@nestjs/common';
import { UpdateUserDto } from './dto/update-user.dto';
import { OrmService } from 'src/database/orm.service';
import { PasswordHash } from '../auth/password.hash';
import { RegisterDto } from '../auth/dto/register.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { OtpType, Prisma, User } from '@prisma/client';
import { VerificationService } from '../auth/services/verification.service';
import * as randomstring from 'randomstring';
import { QueryBag } from 'src/interfaces/query-bag.interface';
import { PaginationService } from 'src/database/pagination.service';
import { UpdateProfileDto } from '../auth/dto/update-profile.dto';
import { SettingsService } from '../settings/services/settings.service';

@Injectable()
export class UsersService {
    model: string = 'user';
    constructor(
        private ormService: OrmService,
        @Inject(forwardRef(() => VerificationService))
        private verificationService: VerificationService,
        private readonly paginationService: PaginationService,
        private readonly settingService:SettingsService,
    ) {}

    async create(dto: RegisterDto | CreateUserDto): Promise<object | any> {
        // const code = await this.createReferralCode();
        // const referral = `example.com/referral/?ref=${code}`;

        const credibilityScore = await this.settingService.get("DEFAULT_DRIVERS_CREDIBILITY_SCORE")
        const maxPickupDistance = await this.settingService.get("DEFAULT_DRIVERS_MAX_PICKUP_DISTANCE")

        let userData = {
            first_name: dto.first_name,
            last_name: dto.last_name,
            // referralLink: referral,
            // referral_code: code,
            email: dto.email,
            phone: dto.phone,
            gender: dto.gender,
            provider: dto.provider,
            max_pickup_distance: +maxPickupDistance.value,
            credibility_score: +credibilityScore.value
        };
        if (dto.hasOwnProperty('roles')) {
            userData['roles'] = {
                create: this.prepareUserQuery(dto['roles']),
            };
        }
        if (dto.hasOwnProperty('role')) {
            userData[ 'roles' ] = {
                create: this.prepareUserQuery(dto[ 'role' ]),
            };
        }
        const user = await this.ormService.user.create({
            data: userData,
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                roles: {
                    select: {
                        role: {
                        select:{
                            id:true,
                            name:true,
                        }
                        },
                    },
                },
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                }
            }
        });
        if (!user) return null;
        const { sent, message } = await this.verificationService.sendOtp(
            user.id,
            OtpType.register,
        );
        return {
            user,
            message,
        };
    }

    async list(query: any) {
        return await this.paginationService.paginate(this.model, query, {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            phone: true,
            gender: true,
            created_at: true,
            updated_at: true,
            roles: true,
            max_pickup_distance: true
        });
    }

    async findOne(id: any) {
        const user = await this.ormService.user.findUnique({
            where: {
                id: id,
            },
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                },
                roles: {
                    select: {
                        role: true,
                    },
                },
            }
        });
        if (!user) {
            throw new BadRequestException(`Record not found`);
        }
        return user;
    }

    async updateFields(id: number, data: any): Promise<any> {
        const user = await this.findOne(id);
        if (!user) {
            throw new BadRequestException(`Record not found`);
        }
        return await this.ormService.user.update({
            where: {
                id: user.id,
            },
            data: data,
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                roles: {
                    select: {
                        role: {
                        select:{
                            id:true,
                            name:true,
                        }
                        },
                    },
                },
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                }
            }
        });
    }

    async update(id: number, dto: UpdateUserDto | UpdateProfileDto ): Promise<User> {
        const user = await this.findOne(id);
        if (!user) {
            throw new HttpException(`Record not found`, HttpStatus.NOT_FOUND);
        }
        let userData: Prisma.UserUncheckedUpdateInput = {
            first_name: dto.first_name,
            last_name: dto.last_name,
            email: dto.email,
            phone: dto.phone,
            gender: dto.gender,
            provider: dto.provider,
            state_id:dto.state_id,
            max_pickup_distance: dto.max_pickup_distance,
        };
        if (dto.hasOwnProperty('roles')) {
            userData['roles'] = {
                create: this.prepareUserQuery(dto['roles']),
            };
        }
        if (dto.hasOwnProperty('role')) {
            userData[ 'roles' ] = {
                create: this.prepareUserQuery(dto[ 'role' ]),
            };
        }

        if (dto.hasOwnProperty('email') && user.email !== dto.email) {
            userData[ 'email_verified' ] = false;
        }
        if (dto.hasOwnProperty('phone') && user.phone !== dto.phone) {
            userData[ 'phone_verified' ] = false;
        }
        
        return await this.ormService.user.update({
            where: {
                id: user.id,
            },
            data: userData,
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                roles: {
                    select: {
                        role: {
                        select:{
                            id:true,
                            name:true,
                        }
                        },
                    },
                },
                state_id:true,
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                }
            }
        });
    }

    async remove(id: number) {
        const user = await this.findOne(id);
        if (!user) {
            throw new BadRequestException(`Record not found`);
        }

        if (user.id === 1) {
            throw new HttpException(
                'User Cannot be deleted',
                HttpStatus.BAD_REQUEST,
            );
        }
        return await this.ormService.user.delete({
            where: {
                id: id,
            },
            
        });
    }

    async findByEmail(email: string): Promise<object | any> {
        const user = await this.ormService.user.findUnique({
            where: {
                email: email,
            },
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                roles: {
                    select: {
                        role: {
                        select:{
                            id:true,
                            name:true,
                        }
                        },
                    },
                },
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                }
            }
        });
        if (!user) {
            return null;
        }
        return user;
    }
    async findByPhone(phone: string): Promise<object | any> {
        const user = await this.ormService.user.findUnique({
            where: {
                phone: phone,
            },
            select:{
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                gender: true,
                email_verified: true,
                phone_verified: true,
                created_at: true,
                updated_at: true,
                provider: true,
                referral_code: true,
                last_login: true,
                max_pickup_distance: true,
                account_balance: true,
                credibility_score: true,
                roles: {
                    select: {
                        role: {
                        select:{
                            id:true,
                            name:true,
                        }
                        },
                    },
                },
                state:{
                    select:{
                        name:true,
                        id:true
                    }
                }
            }
        });
        if (!user) {
            return null;
        }
        return user;
    }

    async findMany(query: QueryBag): Promise<object | any> {
        return await this.ormService.user.findMany(query);
    }

    async selectRelated(
        conditions: object,
        select: object = {},
    ): Promise<object | any> {
        const query = {};
        if (conditions) {
            query['where'] = conditions;
        }

        if (select) {
            query['select'] = select;
        }

        return await this.ormService.user.findFirst(query);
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

    async hasPermissions(id: number, permissions: string[]): Promise<boolean> {
        const roleIds = [];
        const permissionIds = [];

        const permissionObjects = await this.ormService.permission.findMany({
            where: {
                name: { in: permissions },
            },
            select: {
                id: true,
            },
        });
        const user = await this.ormService.user.findUnique({
            where: {
                id: id,
            },
            select: {
                roles: true,
            },
        });

        if (user.roles.length == 0) {
            return false;
        }

        user.roles.forEach((element) => roleIds.push(element.role_id));
        permissionObjects.forEach((element) => permissionIds.push(element.id));

        const userRolesPermissions = await this.ormService.role.findMany({
            where: {
                id: { in: roleIds },
            },
            select: {
                permissions: {
                    where: {
                        permission_id: { in: permissionIds },
                    },
                },
            },
        });
        return userRolesPermissions[0]['permissions'].length > 0;
    }

    prepareUserQuery(roles: string[]) {
        const query = [];
        if (Array.isArray(roles)) {
            roles.forEach((role) => {
                query.push({
                    role: {
                        connect: {
                            name: role,
                        },
                    },
                });
            });
        } else {
            query.push({
                role: {
                    connect: {
                        name: roles,
                    },
                },
            });
        }
        return query;
    }
    async createReferralCode() {
        const code = randomstring.generate({
            capitalization: 'uppercase',
            readable: true,
            length: 10,
        });
        const exists = await this.ormService.user.findUnique({
            where: {
                referral_code: code,
            },
        });
        if (exists) {
            return this.createReferralCode();
        }
        return code;
    }
}
