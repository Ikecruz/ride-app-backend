import {
    Controller,
    Post,
    Get,
    Body,
    Req,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { VerifyOtpDto } from './../dto/verify-otp.dto';
import { VerificationService } from '../services/verification.service';
import { BypassVerification } from '../decorators/bypass-verification.decorator';

@Controller('verification')
export class VerificationController {
    constructor(private readonly verificationService: VerificationService) {}

    @Get('otp/send')
    @BypassVerification()
    @HttpCode(HttpStatus.OK)
    async sendOtp(@Req() request) {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.verificationService.sendVerificationOtp(sub);
    }

    @Post('otp/verify')
    @BypassVerification()
    @HttpCode(HttpStatus.OK)
    async verifyEmailOtp(@Req() request, @Body() verifyOtpDto: VerifyOtpDto) {
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return await this.verificationService.verifyOtp(sub, verifyOtpDto.otp);
    }
}
