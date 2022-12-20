import {
    BadRequestException,
    ForbiddenException,
    forwardRef,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../../users/users.service';
import { RegisterDto } from '../dto/register.dto';
import { PasswordHash } from '../password.hash';
import configuration from '../../../../configs';
import { LoginDto } from '../dto/login.dto';
import { OtpService } from 'src/modules/otp/otp.service';
import { SmsService } from 'src/modules/sms/sms.service';
import { OtpType } from '@prisma/client';
import { VerificationService } from './verification.service';
import { ConfigService } from '@nestjs/config';
import * as moment from 'moment';

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly passwordHash: PasswordHash,
        @Inject(forwardRef(() => UsersService))
        private readonly usersService: UsersService,
        private readonly otpService: OtpService,
        private readonly smsService: SmsService,
        private readonly verificationService: VerificationService,
        private readonly configService: ConfigService,
    ) {}

    async isAccountInformationComplete(sub: number) {
        const user = await this.usersService.findOne(sub);
        return !(user && user.first_name && user.last_name && user.gender);
    }

    async generateNewToken(userId: string, email: string): Promise<string> {
        const token = await this.jwtService.signAsync(
            {
                email,
                sub: userId,
            },
            {
                secret: <string>configuration().jwt.access.secret,
                expiresIn: configuration().jwt.access.signInOptions.expiresIn,
            },
        );
        return token;
    }

    async validateUser(email: string, passwordText: string): Promise<object> {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            throw new BadRequestException(`User ${email} not found`);
        }
        const passwordVerification = await this.passwordHash.verify(
            user.password,
            passwordText,
        );
        if (!passwordVerification) {
            return null;
        }
        // return the user's data except password
        const { password, ...result } = user;
        return result;
    }

    async register(registerDto: RegisterDto): Promise<object> {
        const { user, message } = await this.usersService.create(registerDto);
        if (!user) {
            throw new BadRequestException(`Registration failed`);
        }
        const token = await this.generateNewToken(user.id, user.email);

        return {
            user,
            token,
            message,
        };
    }

    async login(loginDto: LoginDto): Promise<object> {
        const user = await this.usersService.findByPhone(loginDto.phone);
        if (!user) {
            throw new ForbiddenException('Invalid credentials');
        }
        if (!loginDto.otp) {
            const { sent, token, message } =
                await this.verificationService.sendOtp(user.id, OtpType.login);

            if (
                sent &&
                this.configService.get('app.environment') !== 'production'
            ) {
                throw new HttpException(
                    `Login request has been submitted. Please use code:${token} to complete your login request`,
                    HttpStatus.CREATED,
                );
            }

            if (sent) {
                throw new HttpException(
                    `OTP has been sent to your ${user.provider.toUpperCase()}. Please re-login and submit the code to complete your login request`,
                    HttpStatus.CREATED,
                );
            }
            throw new HttpException(message, HttpStatus.BAD_REQUEST);
        }
        await this.otpService.verify(user.id, loginDto.otp, OtpType.login);
        await this.usersService.updateFields(user.id, {
            last_login: moment().toDate(),
        });
        const token = await this.generateNewToken(user.id, user.email);

        return {
            user,
            token,
        };
    }

    async profile(id: number): Promise<object> {
        const user = await this.usersService.findOne(id);
        return user;
    }

    async isProviderVerification(id: number): Promise<boolean> {
        const user = await this.usersService.findOne(id);
        if (user.provider == 'email') {
            return user.email_verified;
        }
        if (user.provider == 'phone') {
            return user.phone_verified;
        }
        return false;
    }
}
