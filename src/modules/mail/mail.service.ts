import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MailService {
    constructor(private readonly mailerService: MailerService) {}
    async send(
        email: string,
        subject: string,
        template: string,
        context: object | null,
    ) {
        return this.mailerService.sendMail({
            to: email,
            subject,
            template,
            context,
        });
    }

    async sendNoTemplate(email: string, subject: string, body: string) {
        console.log(email);
        return this.mailerService.sendMail({
            to: email,
            subject,
            html: body,
        });
    }
    async sendMany(emails: string[], subject: string, body: string) {
        const promises = emails.map((email) =>
            this.sendNoTemplate(email, subject, body),
        );
        return Promise.all(promises);
    }
}
