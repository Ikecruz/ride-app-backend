import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { HttpStatus } from '@nestjs/common/enums';
import { HttpException } from '@nestjs/common/exceptions';
import { Provider } from '@prisma/client';
import { MailService } from '../../mail/mail.service';
import { OtpService } from '../../otp/otp.service';
import { SmsService } from '../../sms/sms.service';
import { UsersService } from '../../users/users.service';

@Injectable()
export class VerificationService {
    constructor(
        private readonly otpService: OtpService,
        private readonly mailService: MailService,
        private readonly smsService: SmsService,
        @Inject(forwardRef(() => UsersService))
        private readonly userService: UsersService,
    ) {}

    async sendVerificationOtp(userId: number): Promise<object | any> {
        const user = await this.userService.findOne(userId);
        const status = {
            sent: true,
            message: `Verification code has been sent to your ${user.provider}. Please check your inbox`
        }
        const token = await this.otpService.create(user.id, user.provider);
        try {
            if (user.provider == 'email') {
                await this.mailService.send(
                    user.email,
                    'Hi there verify your email',
                    'verify-mail',
                    {
                        token: token,
                        email: user.email,
                    },
                );
            }
            if (user.provider == 'phone') {
                const user = await this.userService.findOne(userId);
                const token = await this.otpService.create(user.id, 'phone');
                const body = `Your mobile number verification code is ${token}. Do not share this information`;
                const smsObject = await this.smsService.send(user.phone, body);
                console.log(smsObject)
                if (smsObject.errorMessage !== null) {
                    status.sent = false;
                    status.message = `Could not send verification code to your ${user.provider}} Please confirm your if it is valid`
                }
            }
        } catch (error) {
            throw new HttpException(
                'An error has occurred', 
                HttpStatus.INTERNAL_SERVER_ERROR
            )
        }
        
        return status
    }

    async verifyOtp(userId: number, token: string): Promise<object | any> {
        const user = await this.userService.findOne(userId);
        await this.otpService.verify(token, userId, user.provider);
        const data = new Object();
        switch (user.provider) {
            case <Provider>'phone':
                data['phone_verified'] = true;
                break;
            case <Provider>'email':
                data['email_verified'] = true;
            default:
                break;
        }
        await this.userService.updateFields(userId, data);
        return {
            verified: true,
            message: `Your ${user.provider} has been verified successfully`
        };
    }
}
