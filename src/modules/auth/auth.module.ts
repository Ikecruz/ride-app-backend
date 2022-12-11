import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MailModule } from '../mail/mail.module';
import { OtpModule } from '../otp/otp.module';
import { SmsModule } from '../sms/sms.module';
import { AuthService } from './services/auth.service';
import { RolesController } from './controllers/role.controller';
import { PasswordHash } from './password.hash';
import { RolesService } from './services/roles.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { VerificationService } from './services/verification.service';
import { AuthController } from './controllers/auth.controller';
import { VerificationController } from './controllers/verification.controller';

@Global()
@Module({
    imports: [JwtModule.register({}), OtpModule, MailModule, SmsModule],
    providers: [
        AuthService,
        JwtStrategy,
        PasswordHash,

        RolesService,
        VerificationService,
    ],
    exports: [AuthService, PasswordHash, VerificationService, RolesService],
    controllers: [AuthController, RolesController, VerificationController],
})
export class AuthModule {}
