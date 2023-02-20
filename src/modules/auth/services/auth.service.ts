import { JwtPayload } from './../../../common/types/jwtPayload.type';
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
import { OtpService } from 'src/modules/notifications/services/otp.service';
import { OtpType, Provider } from '@prisma/client';
import { VerificationService } from './verification.service';
import { ConfigService } from '@nestjs/config';
import * as moment from 'moment';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { MediaService } from 'src/modules/media/media.service';

@Injectable()
export class AuthService {
    async refreshToken(refreshTokenDto: RefreshTokenDto) {
        try {
            const { sub } = this.jwtService.verify<JwtPayload>(
                refreshTokenDto.refreshToken,
                {
                    secret: configuration().jwt.refresh.secret,
                },
            );
            const user: any = await this.usersService.findOne(sub);
            await this.usersService.updateFields(user.id, {
                last_login: moment().toDate(),
            });
            const accessToken = await this.generateNewToken(
                user.id,
                user.email,
                'access',
            );
            const refreshToken = await this.generateNewToken(
                user.id,
                user.email,
                'refresh',
            );

            return {
                user,
                accessToken,
                refreshToken,
            };
        } catch (e) {
            throw new HttpException(
                'Verification failed' ,
                HttpStatus.FORBIDDEN,
            );
        }
    }
    async uploadPhoto(id: number, image: Express.Multer.File) {
      const {url} = await this.mediaService.uploadImage(image,'images/users')
      if(!url){
        throw new HttpException('Image upload failed',HttpStatus.NOT_MODIFIED)
      }
      const updated = await this.usersService.updateFields(id,{
        profile_picture:url
      })
      return updated
    }
    constructor(
        private readonly jwtService: JwtService,
        private readonly passwordHash: PasswordHash,
        @Inject(forwardRef(() => UsersService))
        private readonly usersService: UsersService,
        private readonly otpService: OtpService,
        private readonly verificationService: VerificationService,
        private readonly configService: ConfigService,
        private readonly mediaService:MediaService
    ) {}

    async isAccountInformationComplete(sub: number) {
        const user = await this.usersService.findOne(sub);
        return !(user && user.first_name && user.last_name && user.gender);
    }

    async generateNewToken(
        userId: string,
        email: string,
        type: 'access' | 'refresh',
    ): Promise<string> {
        const token = await this.jwtService.signAsync(
            {
                email,
                sub: userId,
            },
            {
                secret: <string>configuration().jwt[type].secret,
                expiresIn: configuration().jwt[type].signInOptions.expiresIn,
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
        const accessToken = await this.generateNewToken(
            user.id,
            user.email,
            'access',
        );
        const refreshToken = await this.generateNewToken(
            user.id,
            user.email,
            'refresh',
        );

        return {
            user,
            accessToken,
            refreshToken,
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
        const accessToken = await this.generateNewToken(
            user.id,
            user.email,
            'access',
        );
        const refreshToken = await this.generateNewToken(
            user.id,
            user.email,
            'refresh',
        );

        return {
            user,
            accessToken,
            refreshToken,
        };
    }

    async profile(id: number): Promise<object> {
        const user = await this.usersService.findOne(id);
        return user;
    }

    async isProviderVerified(id: number): Promise<boolean> {
        const user = await this.usersService.findOne(id);
        return user.provider === Provider.email
            ? user.email_verified
            : user.provider === Provider.phone
            ? user.phone_verified
            : false;
    }
}
