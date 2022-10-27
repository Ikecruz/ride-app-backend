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
import { AuthService } from '../auth.service';
import { Guest } from '../decorators/public.decorator';
import { LoginDto } from '../dto/login.dto';
import { RegisterDto } from '../dto/register.dto';
import { VerificationService } from '../verification.service';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService,private readonly verificationService:VerificationService) {}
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

    @Get('profile')
    @HttpCode(HttpStatus.OK)
    async profile(@Req() request): Promise<any> {
        const { sub, ...rest }: { sub: number; rest: any } = request.user;
        return await this.authService.profile(sub);
    }
}
