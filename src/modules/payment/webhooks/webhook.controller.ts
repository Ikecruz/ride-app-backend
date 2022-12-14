import { Body, Controller, Post, Req } from '@nestjs/common';
import { WebhookService } from './services/webhook.service';

@Controller('webhook')
export class WebhookController {
    constructor(private readonly webHookService: WebhookService) {}
    @Post('/paystack')
    async paystackWebHook(@Body() body, @Req() req) {
        const hash = req.headers['x-paystack-signature'];
        await this.webHookService.verifyPaystackOrigin(hash, req.body);
        await this.webHookService.validatePaystackRequest(body.data)   
    }

    @Post('/flutterwave')
    async flutterwaveWebHook(@Body() body,@Req() req){
        await this.webHookService.validateFlutterwaveRequest(body.data)
    }

}
