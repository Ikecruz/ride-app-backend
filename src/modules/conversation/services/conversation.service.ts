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
        const chats = (
            await this.ormService.message.findMany({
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
                include: {
                    sender: true,
                    recipient: true,
                },
            })
        ).map((messsage) => {
            const account_officer =
                messsage.sender_id == supervisor_id
                    ? messsage.recipient
                    : messsage.sender;
            return { account_officer, messsage };
        });
        return chats;
    }

    async listForAccountOfficer(account_officer_id: number) {
        const drivers = (
            await this.accountManagerService.listDrivers(account_officer_id)
        ).map((driver) => driver.id);
        const chats = (
            await this.ormService.message.findMany({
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
                include: {
                    sender: true,
                    recipient: true,
                },
            })
        ).map((messsage) => {
            const driver =
                messsage.sender_id == account_officer_id
                    ? messsage.recipient
                    : messsage.sender;
            return { driver, messsage };
        });
        return chats;
    }
}
