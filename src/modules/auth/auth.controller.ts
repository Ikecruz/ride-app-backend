import {
    Controller,
    Post,
    Get,
    Body,
    UseGuards,
    Req,
    HttpCode,
    HttpStatus,
    Res,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Guest } from './decorators/public.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { VerificationService } from './verification.service';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService,private readonly verificationService:VerificationService) {}
    @Post('otp/email')
    async sendEmailOtp(@Req() request){
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.verificationService.sendEmailVerificationOtp(sub)
    }
    @Post('otp/email/verify')
    async verifyEmailOtp(@Req() request,@Body() verifyOtpDto:VerifyOtpDto){
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.verificationService.verifyEmailOtp(sub,verifyOtpDto.otp)
    }
    @Post('otp/phone')
    async sendPhoneOtp(@Req() request){
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.verificationService.sendNumberVerificationOtp(sub)
    }
    @Post('otp/phone/verify')
    async verifyPhoneOtp(@Req() request,@Body() verifyOtpDto:VerifyOtpDto){
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.verificationService.verifyNumberOtp(sub,verifyOtpDto.otp)
    }

    @Guest()
    @Post('register')
    @HttpCode(HttpStatus.CREATED)
    async register(@Body() registerDto: RegisterDto): Promise<any> {
        return await this.authService.register(registerDto);
    }

    @Guest()
    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto): Promise<any> {
        return await this.authService.login(loginDto);
    }
    @Guest()
    @Get('google/login')
    @UseGuards(AuthGuard('google'))
    handleLogin(@Req() req) {}

    // api/auth/google/redirect
    @Guest()
    @Get('google/redirect')
    @UseGuards(AuthGuard('google'))
    handleRedirect(@Req() req: Request, @Res() res: Response) {
        const details = req.user;
        console.log(details);

        if (details['isNew'] == true) {
            return res.redirect('/auth/profile?key=' + details['token']);
        }
        return res.send({ user: details });
    }
    @Get('profile')
    @HttpCode(HttpStatus.OK)
    async profile(@Req() request): Promise<any> {
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.authService.profile(sub);
    }
}
