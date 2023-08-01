import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { LicenseService } from 'src/modules/license/services/license.service';
import { BankAccountService } from 'src/modules/payment/services/bank-account.service';
import { UsersService } from 'src/modules/users/users.service';
import { VehicleService } from 'src/modules/vehicle/services/vehicle.service';
import { UpdateDocumentDto } from '../dto/update-document.dto';

@Injectable()
export class ApprovalsService {
    constructor(
        private readonly ormService: OrmService,
        private readonly vehicleService: VehicleService,
        private readonly bankaccountService: BankAccountService,
        private readonly licenseService: LicenseService,
        private readonly usersService: UsersService,
    ) {}
    async listAll() {
        const vehicles = (await this.vehicleService.list()).map(
            (vehicle) => vehicle.user.id,
        );
        const users = await this.ormService.user.findMany({
            where: {
                OR: [
                    {
                        license: {
                            isNot: null,
                        },
                    },
                    {
                        id: {
                            in: vehicles,
                        },
                    },
                    {
                        bank_account: {
                            isNot: null,
                        },
                    },
                ],
            },
            include: {
                license: true,
                vehicles: true,
                bank_account: true,
                approved_by: true,
                state: true,
                
            },
        });
        return users;
    }
    async listForAccountManager(officer_id: number) {
        const vehicles = (await this.vehicleService.list()).map(
            (vehicle) => vehicle.user.id,
        );
        const users = await this.ormService.user.findMany({
            where: {
                OR: [
                    {
                        license: {
                            isNot: null,
                        },
                    },
                    {
                        id: {
                            in: vehicles,
                        },
                    },
                    {
                        bank_account: {
                            isNot: null,
                        },
                    },
                ],
                AND: [
                    {
                        manager: {
                            manager_id: officer_id,
                        },
                    },
                ],
            },
            select: {
                id: true,
                first_name:true,
                last_name:true,
                picture:true,
                verification: true,
                vehicles: true,
                license: true,
                bank_account: true,
                approved_by: true,
                created_at: true,
                updated_at: true,
                last_login: true,
                is_active: true,
            },
        });
        return users;
    }
    async approve(approver_id: number, dto: UpdateDocumentDto) {
        const service = await this.getServiceForType(dto.type);
        if (dto.type == 'inspection') {
            return service.updateFields(dto.id, {
                inspected_by_id: approver_id,
                physical_verification: dto.verification,
            });
        }
        return service.updateFields(dto.id, {
            approved_by_id: approver_id,
            verification: dto.verification,
        });
    }

    async getServiceForType(type: string) {
        switch (type) {
            case 'bank': {
                return this.bankaccountService;
            }

            case 'license': {
                return this.licenseService;
            }

            case 'vehicle':
            case 'inspection': {
                return this.vehicleService;
            }

            case 'user': {
                return this.usersService;
            }
        }
    }
}
