import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { MailTemplateHelpersService } from './mail-template-helpers.service';
import { TemplateType } from '@prisma/client';
import * as path from 'path';

@Injectable()
export class MailService {
    constructor(
        private readonly mailerService: MailerService,
        private readonly mailTemplateHelperService: MailTemplateHelpersService,
    ) { }

    private async sendMail(email: string, subject: string, options: any) {
        try {
            return await this.mailerService.sendMail(options);
        } catch (error) {
            console.error(error);
        }
    }

    async send(
        email: string,
        subject: string,
        template: string,
        context: object | null,
    ) {
        const templatePath = path.join(__dirname, '../../../mail-templates', template);
        return await this.sendMail(email, subject, {
            to: email,
            subject,
            template: templatePath,
            context,
        });
    }

    async sendWithoutTemplate(email: string, subject: string, body: string) {
        return await this.sendMail(email, subject, {
            to: email,
            subject,
            html: body,
        });
    }

    async sendMany(
        emails: string[],
        subject: string,
        body: string,
        template?: string,
        template_type?: TemplateType,
        props: any[] = [],
    ) {
        console.log(props);
        if (template) {
            const promises = emails.map(async (email, index) => {
                let context = {};
                if (props[ index ]) {
                    context = await (await this.mailTemplateHelperService.getTemplateInfo(template_type))(
                        props[ index ],
                    );
                    console.log(context);
                }
                return await this.send(email, subject, template, context);
            });
            return Promise.all(promises);
        }

        const promises = emails.map((email) => this.sendWithoutTemplate(email, subject, body));
        return Promise.all(promises);
    }
}
