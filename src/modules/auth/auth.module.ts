import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MailModule } from '../mail/mail.module';
import { OtpModule } from '../otp/otp.module';
import { SmsModule } from '../sms/sms.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RolesController } from './controllers/role.controller';
import { PasswordHash } from './password.hash';
import { RolesService } from './roles.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { VerificationService } from './verification.service';

@Global()
@Module({
    imports: [JwtModule.register({}),OtpModule,MailModule,SmsModule],
    providers: [AuthService, JwtStrategy, PasswordHash, RolesService,VerificationService],
    exports: [AuthService, PasswordHash],
    controllers: [AuthController, RolesController],
})
export class AuthModule {}
