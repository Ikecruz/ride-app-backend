import { BadRequestException, Injectable } from '@nestjs/common';
import { NotificationService } from 'src/modules/notifications/services/notification.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { UsersService } from 'src/modules/users/users.service';
import { compile } from 'handlebars';
import {
    MailField,
    UpdateOweNotification,
} from '../dto/update-owe-notification.dto';
import { readFileSync } from 'fs';
import { join } from 'node:path';

@Injectable()
export class OweNotificationService {
    constructor(
        private readonly settingsService: SettingsService,
        private readonly notificationService: NotificationService,
        private readonly usersService: UsersService,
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
            key: 'PERCENTAGE_FOR_SECOND_OWE_MAIL',
            value: `${dto.percentage}`,
        });
        await this.saveMessage(dto.first,"FIRST")
        await this.saveMessage(dto.second,"SECOND")
        await this.saveMessage(dto.third,"LAST")
        return {success:true}
    }
    async list() {
        const all = await Promise.all([
            this.getMessage('FIRST'),
            this.getMessage('SECOND'),
            this.getMessage('LAST'),
        ]);
        return all;
    }

    async warn(userid: number) {
        try {
            const user = await this.usersService.findOne(userid);

            if (user.account_balance.isPositive()) {
                return false;
            }

            const [{ value: min }, { value: max }, { value: percentage }] =
                await Promise.all([
                    this.settingsService.get('MINIMUM_OWED_AMOUNT'),
                    this.settingsService.get('MAXIMUM_OWED_AMOUNT'),
                    this.settingsService.get('PERCENTAGE_FOR_SECOND_OWE_MAIL'),
                ]);
            const mid = (parseInt(percentage) / 100) * parseInt(max);
            const owe_amount = user.account_balance.absoluteValue().toNumber();

            const [first_message, second_message, final_message] =
                await Promise.all([
                    this.getMessage('FIRST'),
                    this.getMessage('SECOND'),
                    this.getMessage('LAST'),
                ]);

            if (owe_amount >= parseInt(min) && owe_amount < mid) {
                const body = first_message.body.rawstring
                    ? first_message.body.rawstring
                    : compile(
                          readFileSync(
                              join(
                                  process.cwd(),
                                  `./src/mail-templates/${first_message.body.template}`,
                              ),
                              'utf8',
                          ),
                      )({});
                this.notificationService.sendNotification(
                    'mail',
                    [user],
                    first_message.subject,
                    body,
                    ['owe notification'],
                );
                return true;
            }
            if (owe_amount >= mid && owe_amount < parseInt(max)) {
                const body = second_message.body.rawstring
                    ? second_message.body.rawstring
                    : compile(
                          readFileSync(
                              join(
                                  process.cwd(),
                                  `./src/mail-templates/${second_message.body.template}`,
                              ),
                              'utf8',
                          ),
                      )({});
                this.notificationService.sendNotification(
                    'mail',
                    [user],
                    second_message.subject,
                    body,
                    ['owe notification'],
                );
                return true;
            }
            if (owe_amount >= parseInt(max)) {
                const body = final_message.body.rawstring
                    ? final_message.body.rawstring
                    : compile(
                          readFileSync(
                              join(
                                  process.cwd(),
                                  `./src/mail-templates/${final_message.body.template}`,
                              ),
                              'utf8',
                          ),
                      )({});
                this.notificationService.sendNotification(
                    'mail',
                    [user],
                    final_message.subject,
                    body,
                    ['owe notification'],
                );
                return true;
            }
        } catch (e: unknown) {
            // if(e instanceof BadRequestException){
            //     return null
            // }
            console.log(e);
            return null;
        }
    }

    private async saveMessage(
        mail: MailField,
        prefix: 'FIRST' | 'SECOND' | 'LAST',
    ) {
        const subject = prefix + '_OWE_MAIL_SUBJECT';

        const body = prefix + '_OWE_MAIL_BODY';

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

    private async getMessage(prefix: 'FIRST' | 'SECOND' | 'LAST') {
        const subject = (
            await this.settingsService.get(prefix + '_OWE_MAIL_SUBJECT')
        ).value;

        const body = (await this.settingsService.get(prefix + '_OWE_MAIL_BODY'))
            .value;

        const bodyjson = JSON.parse(body) as {
            template: string | undefined;
            rawstring: string | undefined;
        };

        return {
            subject,
            body: bodyjson,
        };
    }
}
