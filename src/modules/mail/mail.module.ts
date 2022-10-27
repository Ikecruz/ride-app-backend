import { MailerModule } from "@nestjs-modules/mailer";
import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from "path";
import { MailService } from "./mail.service";

@Module({
imports:[MailerModule.forRootAsync({
    imports: [ConfigModule],
    useFactory: async (config: ConfigService) => ({
        transport: {
            host: config.get('EMAIL_HOST'),
            secure: false,
            port:config.get('EMAIL_PORT'),
            auth: {
                user: config.get('EMAIL_USER'),
                pass: config.get('EMAIL_PASSWORD'),
            },
        },
        defaults: {
            from: 'dev@example.com'
        },
        template: {
            dir: join(__dirname, './mail-templates'),
            adapter: new HandlebarsAdapter(),
            options: {
                strict: false,

            }
        }
    }),
    inject: [ConfigService]
}),ConfigModule],
providers:[MailService],
exports:[MailService]
})
export class MailModule{}