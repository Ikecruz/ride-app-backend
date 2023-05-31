import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { FlutterWaveGateway } from '../gateways/flutterwave.gateway';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';
import { PayDto } from '../dto/pay.dto';

@Controller('payments/pay-driver')
export class PayController {
    constructor(private readonly flutterwaveGateway: FlutterWaveGateway) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async request(
        @Body() dto: PayDto, 
        @AuthUser() user: User
    ) {
        return this.flutterwaveGateway.createVirtualAccount(user.id, dto);
    }
}
