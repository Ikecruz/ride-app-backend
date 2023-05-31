import { Body, Controller, Post, Req, Res } from '@nestjs/common';
import { WebhookService } from './services/webhook.service';
import { Request, Response } from 'express';
import { Guest } from 'src/modules/auth/decorators/public.decorator';
import { BypassVerification } from 'src/modules/auth/decorators/bypass-verification.decorator';

@Controller('webhook')
export class WebhookController {
    constructor(private readonly webHookService: WebhookService) {}
    @Post('/paystack')
    @Guest()
    @BypassVerification()
    async paystack(@Body() body, @Req() req: Request, @Res() res: Response) {
        const hash = <string>req.headers['x-paystack-signature'];
        await this.webHookService.verifyPaystackOrigin(hash, req.body);
        res.status(200).send('success');
        await this.webHookService.validatePaystackRequest(body);
    }

    @Post('/flutterwave')
    @Guest()
    @BypassVerification()
    async flutterwave(@Body() body, @Req() req: Request, @Res() res: Response) {
        res.status(200).send();
        console.log(body);
        await this.webHookService.validateFlutterwaveRequest(body);
    }
}
