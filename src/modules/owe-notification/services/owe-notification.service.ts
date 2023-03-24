import { Injectable } from '@nestjs/common';
import { NotificationService } from 'src/modules/notifications/services/notification.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { UsersService } from 'src/modules/users/users.service';
import { MailField, UpdateOweNotification } from '../dto/update-owe-notification.dto';

@Injectable()
export class OweNotificationService {
    constructor(
        private readonly settingsService: SettingsService,
        private readonly notificationService: NotificationService,
        private readonly usersService:UsersService
    ) {}

    async update(dto: UpdateOweNotification) {
        await this.settingsService.update({
            key: 'MAXIMUM_OWED_AMOUNT',
            value: `${dto.max_owe_amount}`,
        });
        await this.settingsService.update({
            key: 'MINIMUM_OWED_AMOUNT',
            value: `${dto.min_owe_amount}`,
        });
        await this.settingsService.update({
            key: 'PERCENTAGE_FOR_SECOMD_OWE_MAIL',
            value: `${dto.percentage}`,
        });
    }
    async list() {
        const all = await Promise.all([this.getMessage("FIRST"),this.getMessage("SECOND"),this.getMessage("LAST")])
        return all
    }

    async warn() {}
    private async saveMessage(
        mail: MailField,
        prefix: 'FIRST' | 'SECOND' | 'LAST',
    ) {
        const subject = prefix + '_OWE_MAIL_SUBJECT';
        const body = prefix + 'OWE_MAIL_BODY';
        await this.settingsService.update({
            key: subject,
            value: mail.subject,
        });
        const jsonstring = JSON.stringify({
            template: mail.template,
            rawstring: mail.body,
        });
        await this.settingsService.update({
            key: body,
            value: jsonstring,
        });
    }

    private async getMessage(prefix: 'FIRST' | 'SECOND' | 'LAST'){
        const subject = (await this.settingsService.get(prefix + 'OWE_MAIL_SUBJECT')).value;
        const body = (
            await this.settingsService.get(prefix + 'OWE_MAIL_BODY')
        ).value;   
        const bodyjson = JSON.parse(body) as {
            template:string|undefined,
            rawstring:string|undefined
        }

        return {
            subject,
            body:bodyjson
        }
    };
}
