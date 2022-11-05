import {
    Controller,
    Post,
    Get,
    Body,
    Req,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { AuthService } from '../services/auth.service';
import { Guest } from '../decorators/public.decorator';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { UpdateInfoDto } from '../dto/update-info.dto';
import { BypassVerification } from '../decorators/bypass-verification.decorator';
import { LoginOtpDto } from '../dto/send-otp.dto';
import { BypassInfoComplete } from '../decorators/bypass-info-complete.decorator';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Guest()
    @BypassVerification()
    @BypassInfoComplete()
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() registerDto: RegisterDto): Promise<any> {
        return await this.authService.register(registerDto);
    }

 
    @BypassVerification()
    @BypassInfoComplete()
    @Post('update/info')
    @HttpCode(HttpStatus.CREATED)
    async updateInfo(@Body() updateInfo: UpdateInfoDto,@Req() request): Promise<any> {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.authService.updateInfo(sub,updateInfo);
    }

    @Guest()
    @BypassVerification()
    @BypassInfoComplete()
    @Post('login/otp')
    @HttpCode(HttpStatus.OK)
    async OtpForlogin(@Body() loginOtpDto:LoginOtpDto): Promise<any> {
        return await this.authService.sendOtpForLogin(loginOtpDto.phone);
    }

    @Guest()
    @BypassVerification()
    @BypassInfoComplete()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto): Promise<any> {
        return await this.authService.login(loginDto);
    }

    @Get('profile')
    @HttpCode(HttpStatus.OK)
    async profile(@Req() request): Promise<any> {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.authService.profile(sub);
    }
}
