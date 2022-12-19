import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { SendNotificationDto } from '../dto/send-notification.dto';
import { MailService } from 'src/modules/mail/mail.service';
import { SmsService } from 'src/modules/sms/sms.service';
import { SendPartialNotificationDto } from '../dto/send-partail-notification.dto';
import { Channel, User } from '@prisma/client';

@Injectable()
export class NotificationService {
    constructor(
        private readonly ormService: OrmService,
        private readonly mailService: MailService,
        private readonly smsService: SmsService,
    ) {}
    async send(channel: Channel, users: User[], subject: string, body: string) {
        switch (channel) {
            case 'mail': {
                const all_emails = users.map((user) => user.email);
                await this.ormService.notification.create({
                    data: {
                        subject: subject,
                        body: body,
                        channel: 'mail',
                        tags: ['All Users'],
                        users: {
                            createMany: {
                                data: users.map((user) => {
                                    return { user_id: user.id };
                                }),
                            },
                        },
                    },
                });
                return this.mailService.sendMany(all_emails, subject, body);
            }
            case 'sms': {
                const phone_numbers = users.map((user) => user.phone);
                await this.ormService.notification.create({
                    data: {
                        subject: subject,
                        body: body,
                        channel: 'sms',
                        tags: ['All Users'],
                        users: {
                            createMany: {
                                data: users.map((user) => {
                                    return { user_id: user.id };
                                }),
                            },
                        },
                    },
                });
                return this.smsService.sendMany(phone_numbers, body);
            }
            default:
                throw new HttpException(
                    'Invalid Channel',
                    HttpStatus.BAD_REQUEST,
                );
        }
    }
   
}
