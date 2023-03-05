import { DynamicModule, Module, Provider } from '@nestjs/common';
import { STRIPE_PROVIDER } from 'src/common/constants/constants';
import { OrmService } from 'src/database/orm.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { SettingsModule } from 'src/modules/settings/settings.module';
import { Stripe } from 'stripe';


@Module({})
export class StripeModule {
    static async initKeys() {
     try {
           const settingsService = new SettingsService(new OrmService())
           const test_mode = await settingsService.get('STRIPE_MODE');
           const secret_key = await (test_mode
               ? settingsService.get('STRIPE_TEST_SECRET_KEY')
               : settingsService.get('STRIPE_SECRET_KEY'));
           const public_key = await (test_mode
               ? settingsService.get('STRIPE_TEST_PUBLIC_KEY')
               : settingsService.get('STRIPE_PUBLIC_KEY'));
   
           return { secret_key: secret_key.value, public_key: public_key.value };
     } catch (e) {
        //console.error(e)
     }
    }
    static async forRoot(config: Stripe.StripeConfig): Promise<DynamicModule> {
        const {secret_key,public_key}= await this.initKeys()
        const stripe = new Stripe(secret_key, config);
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
