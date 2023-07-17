import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { AccountManagerService } from 'src/modules/account-manager/services/account-manager.service';
import { SupervisorService } from 'src/modules/account-manager/services/supervisor.service';

@Injectable()
export class ConversationService {
    constructor(
        private readonly ormService: OrmService,
        private readonly accountManagerService: AccountManagerService,
        private readonly supervisorService: SupervisorService,
    ) {}

    async listForSupervisor(supervisor_id: number) {
      const account_officers = (
            await this.supervisorService.listAccountOfficers(supervisor_id)
        ).map((driver) => driver.id);
        const data = await Promise.all(
            account_officers.map(async (id) => {
                const last_message = await this.ormService.message.findFirst({
                    where: {
                        OR: [
                            {
                                sender_id: supervisor_id,
                                recipient_id: {
                                    in: account_officers,
                                },
                            },
                            {
                                recipient_id: supervisor_id,
                                sender_id: {
                                    in: account_officers,
                                },
                            },
                        ],
                    },
                    orderBy: {
                        created_at: 'desc',
                    },
                    include: {
                        sender: true,
                        recipient: true,
                    },
                });
                if (!last_message) {
                    return null;
                }
                const account_officer =
                    last_message.sender_id == supervisor_id
                        ? last_message.recipient
                        : last_message.sender;
                return { driver: account_officer, last_message };
            }),
        );
        return data.filter(val=>val!==null)
    }

    async listForAccountOfficer(account_officer_id: number) {
        const drivers = (
            await this.accountManagerService.listDrivers(account_officer_id)
        ).map((driver) => driver.id);
        const data = await Promise.all(
            drivers.map(async (id) => {
                const last_message = await this.ormService.message.findFirst({
                    where: {
                        OR: [
                            {
                                sender_id: account_officer_id,
                                recipient_id: {
                                    in: drivers,
                                },
                            },
                            {
                                recipient_id: account_officer_id,
                                sender_id: {
                                    in: drivers,
                                },
                            },
                        ],
                    },
                    orderBy: {
                        created_at: 'desc',
                    },
                    include: {
                        sender: true,
                        recipient: true,
                    },
                });
                if (!last_message) {
                    return null;
                }
                const driver =
                    last_message.sender_id == account_officer_id
                        ? last_message.recipient
                        : last_message.sender;
                return { driver, last_message };
            }),
        );
        return data.filter(val=>val!==null)
    }
}
