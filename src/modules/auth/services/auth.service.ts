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
import { UpdateInfoDto } from '../dto/update-info.dto'
import { PasswordHash } from '../password.hash';
import configuration from '../../../../configs';
import { LoginDto } from '../dto/login.dto';
import { OtpService } from 'src/modules/otp/otp.service';
import { SmsService } from 'src/modules/sms/sms.service';

@Injectable()
export class AuthService {
    async isInfoComplete(sub: number) {
        const user = await this.usersService.findOne(sub)
        if(user.firstname!==null && user.lastname!=null && user.gender!=null){
            return true
        }
        return false
    }
    constructor(
        private readonly jwtService: JwtService,
        private readonly passwordHash: PasswordHash,
        @Inject(forwardRef(() => UsersService))
        private readonly usersService: UsersService,
        private readonly otpService: OtpService,
        private readonly smsService:SmsService
    ) {}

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
        const passwordVerified = await this.passwordHash.verify(
            user.password,
            passwordText,
        );
        if (!passwordVerified) {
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
        await this.otpService.verify(loginDto.otp,user.id,'login')
        const token = await this.generateNewToken(user.id, user.email);

        // return the user's data except password
        const { password, ...result } = user;

        return {
            user: result,
            token,
        };
    }
    async sendOtpForLogin(number:string){
        const user = await this.usersService.findByPhone(number);
        if (!user) {
            throw new ForbiddenException('Invalid credentials');
        }
        const otp = await this.otpService.create(user.id,'login')
        const smsBody = `Your ride login otp is ${otp}`
        const smsObj = await this.smsService.send(number,smsBody)
        if (smsObj.errorMessage!=null) {
            throw new HttpException('An error occured',HttpStatus.INTERNAL_SERVER_ERROR)
        }
        return {
            success:true,
        }
    }

    async updateInfo(userId:number,dto:UpdateInfoDto){
        const user = await this.usersService.findOne(userId);
        const data = {
            firstname:dto.firstname,
            lastname:dto.lastname,
            email:dto.email,
            gender:dto.gender
        }
        await this.usersService.updateFields(userId,data)
        return {
            success:true
        }
    }

    async profile(id: number): Promise<object> {
        const user = await this.usersService.findOne(id);
        return user;
    }

    async isProviderVerified(id: number): Promise<boolean> {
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
