import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { SendNotificationDto } from '../dto/send-notification.dto';
import { MailService } from 'src/modules/mail/mail.service';
import { SmsService } from 'src/modules/sms/sms.service';
import { SendPartialNotificationDto } from '../dto/send-partail-notification.dto';
import { Channel, User } from '@prisma/client';
import { SendRoleNotificationDto } from '../dto/send-roles-notification.dto';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import * as moment from 'moment';
import { throws } from 'assert';
import { CronService } from 'src/modules/cron/services/cron.service';

@Injectable()
export class NotificationService {
    constructor(
        private readonly ormService: OrmService,
        private readonly mailService: MailService,
        private readonly smsService: SmsService,
        private readonly settingsService: SettingsService,
        private readonly cronService: CronService,
    ) {}
    async send(channel: Channel, users: User[], subject: string, body: string, tags:string[]) {
        switch (channel) {
            case 'mail': {
                const all_emails = users.map((user) => user.email);
                await this.ormService.notification.create({
                    data: {
                        subject: subject,
                        body: body,
                        channel: 'mail',
                        tags,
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
                        tags,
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
    sendBackground(
        channel: Channel,
        users: User[],
        subject: string,
        body: string,
        tags:string[]
    ) {
        switch (channel) {
            case 'mail': {
                const all_emails = users.map((user) => user.email);
                this.ormService.notification
                    .create({
                        data: {
                            subject: subject,
                            body: body,
                            channel: 'mail',
                            tags,
                            users: {
                                createMany: {
                                    data: users.map((user) => {
                                        return { user_id: user.id };
                                    }),
                                },
                            },
                        },
                    })
                    .then();
                this.mailService
                    .sendMany(all_emails, subject, body)
                    .then()
                    .catch((e) => {});
                    break
            }
            case 'sms': {
                const phone_numbers = users.map((user) => user.phone);
                this.ormService.notification
                    .create({
                        data: {
                            subject: subject,
                            body: body,
                            channel: 'sms',
                            tags,
                            users: {
                                createMany: {
                                    data: users.map((user) => {
                                        return { user_id: user.id };
                                    }),
                                },
                            },
                        },
                    })
                    .then()
                    .catch((e) => {});
                this.smsService
                    .sendMany(phone_numbers, body)
                    .then()
                    .catch((e) => {});
                    break }
            default:
                throw new HttpException(
                    'Invalid Channel',
                    HttpStatus.BAD_REQUEST,
                );
        }
    }
    async sendToAllUsers(dto: SendNotificationDto) {
        const users = await this.ormService.user.findMany({});
        if (dto.schedule) {
            const date = moment(dto.schedule);
            const name = `mail-sending-on-${date.format('MM/DD/YYYY')}`;
            this.cronService.addCronJob(name, date.toDate(), () =>
                this.sendBackground(dto.channel, users, dto.subject, dto.body,['All users']),
            );
            return {
                success: true,
                message: 'Notification queued',
            };
        }
        return this.send(dto.channel, users, dto.subject, dto.body,['All users']);
    }

    async sendToSpecificUsers(dto: SendPartialNotificationDto) {
        const users = await Promise.all(
            dto.emails.map((email) =>
                this.ormService.user.findFirst({
                    where: {
                        email,
                    },
                }),
            ),
        );
         if (dto.schedule) {
            const date = moment(dto.schedule);
            const name = `mail-sending-on-${date.format('MM/DD/YYYY')}`;
            this.cronService.addCronJob(name, date.toDate(), () =>
                this.sendBackground(dto.channel, users, dto.subject, dto.body,[`To specific users with emails`+users.map((user)=>user.email).join(', ')]),
            );
            return {
                success: true,
                message: 'Notification queued',
            };
        }
        return this.send(dto.channel, users, dto.subject, dto.body,[`To specific users with emails`+users.map((user)=>user.email).join(', ')]);
    }

    async sendToUsersWithRole(dto: SendRoleNotificationDto) {
        const rolesId = (
            await this.ormService.role.findMany({
                where: {
                    name: {
                        in: dto.roles,
                    },
                },
            })
        ).map((role) => role.id);
        const users = await this.ormService.user.findMany({
            where: {
                roles: {
                    some: {
                        role_id: {
                            in: rolesId,
                        },
                    },
                },
            },
        });
        if (dto.schedule) {
            const date = moment(dto.schedule);
            const name = `mail-sending-on-${date.format('MM/DD/YYYY')}`;
            this.cronService.addCronJob(name, date.toDate(), () =>
                this.sendBackground(dto.channel, users, dto.subject, dto.body,['To users with roles'+dto.roles.join(', ')]),
            );
            return {
                success: true,
                message: 'Notification queued',
            };
        }
        return this.send(dto.channel, users, dto.subject, dto.body,['To users with roles'+dto.roles.join(', ')]);
    }
    async sendToInactiveUsers(dto: SendNotificationDto) {
        const wait_time = parseInt(
            (await this.settingsService.get('INACTIVE_USER_WAIT')).value,
        );
        const users = (await this.ormService.user.findMany({})).filter((user) =>
            moment(user.last_login).isBefore(
                moment(user.last_login).add(wait_time, 'week'),
            ),
        );
        if (dto.schedule) {
            const date = moment(dto.schedule);
            const name = `mail-sending-on-${date.format('MM/DD/YYYY')}`;
            this.cronService.addCronJob(name, date.toDate(), () =>
                this.sendBackground(dto.channel, users, dto.subject, dto.body,['To inactive users']),
            );
            return {
                success: true,
                message: 'Notification queued',
            };
        }
        return this.send(dto.channel, users, dto.subject, dto.body,['To inactive users']);
    }
    async sendToInactiveUsersWithRoles(dto: SendRoleNotificationDto) {
        const wait_time = parseInt(
            (await this.settingsService.get('INACTIVE_USER_WAIT')).value,
        );
        const roles_id = (
            await this.ormService.role.findMany({
                where: {
                    name: {
                        in: dto.roles,
                    },
                },
            })
        ).map((role) => role.id);
        const users = (
            await this.ormService.user.findMany({
                where: {
                    roles: {
                        some: {
                            role_id: {
                                in: roles_id,
                            },
                        },
                    },
                },
            })
        ).filter((user) =>
            moment(user.last_login).isBefore(
                moment(user.last_login).add(wait_time, 'week'),
            ),
        ); if (dto.schedule) {
            const date = moment(dto.schedule);
            const name = `mail-sending-on-${date.format('MM/DD/YYYY')}`;
            this.cronService.addCronJob(name, date.toDate(), () =>
                this.sendBackground(dto.channel, users, dto.subject, dto.body,['To inactive users with roles'+dto.roles.join(', ')]),
            );
            return {
                success: true,
                message: 'Notification queued',
            };
        }
        return this.send(dto.channel, users, dto.subject, dto.body,['To inactive users with roles'+dto.roles.join(', ')]);
    }
    async get(id: number) {
        const notication = this.ormService.notification.findFirst({
            where: {
                id,
            },
        });
        if (!notication) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return notication;
    }
    async delete(id: number) {
        await this.get(id);
        return this.ormService.notification.delete({
            where: {
                id,
            },
        });
    }
    async list() {
        return this.ormService.notification.findMany({});
    }
}
