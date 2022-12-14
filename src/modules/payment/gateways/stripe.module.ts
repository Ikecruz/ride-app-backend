import { DynamicModule, Module, Provider } from '@nestjs/common';
import { STRIPE_PROVIDER } from 'src/common/constants/constants';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { SettingsModule } from 'src/modules/settings/settings.module';
import { Stripe } from 'stripe';


@Module({})
export class StripeModule {
    static forRoot(config: Stripe.StripeConfig): DynamicModule {
        const stripe = new Stripe('', config);
        const StripeProvider: Provider = {
            provide: STRIPE_PROVIDER,
            useValue: stripe,
        };
        return {
            imports: [SettingsModule],
            providers: [StripeProvider],
            module: StripeModule,
            exports: [StripeProvider],
            global: true,
        };
    }
}
