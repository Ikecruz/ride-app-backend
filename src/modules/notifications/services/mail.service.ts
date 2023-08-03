import { MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { MailTemplateHelpersService } from './mail-template-helpers.service';
import { TemplateType } from '@prisma/client';

@Injectable()
export class MailService {
    constructor(private readonly mailerService: MailerService,private readonly mailTemplateHelperService:MailTemplateHelpersService) {}

    async send(
        email: string,
        subject: string,
        template: string,
        context: object | null,
    ) {
        try {
            return this.mailerService.sendMail({
                to: email,
                subject,
                template,
                context,
            });
        } catch (error) {
            console.error(error);
        }
    }

    async sendWithoutTemplate(email: string, subject: string, body: string) {
        try {
            return this.mailerService.sendMail({
                to: email,
                subject,
                html: body,
            });
        } catch (error) {
            console.error(error);
        }
    }

    async sendMany(
        emails: string[],
        subject: string,
        body: string,
        template?: string,
        template_type?:TemplateType,
        props: any[] = [],
    ) {
        console.log(props);
        if (template) {
            const promises = emails.map(async (email, index) => {
                let context ={}
                if(props[index]){
                    context = await (await this.mailTemplateHelperService.getTemplateInfo(template_type))(props[index])
                    console.log(context);
                    
                }
                return this.send(email, subject, template, context);
            });
            return Promise.all(promises);
        }
        const promises = emails.map((email) =>
            this.sendWithoutTemplate(email, subject, body),
        );
        return Promise.all(promises);
    }
}
