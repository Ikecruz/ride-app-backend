import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import configuration from '../configs';
import { UsersModule } from './modules/users/users.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { JwtGuard } from './modules/auth/guards/jwt.guard';
import { DatabaseModule } from './database/database.module';
import { PermissionsGuard } from './modules/auth/guards/permission.guard';
import { VerificationGuard } from './modules/auth/guards/verification.guard';
import { VehicleModule } from './modules/vehicle/vehicle.module';
import { LicenseModule } from './modules/license/license.module';
import { PaymentModule } from './modules/payment/payment.module';
// import { ReferralModule } from './modules/referral/referral.module';
import { SettingsModule } from './modules/settings/settings.module';
import { AccountManagerModule } from './modules/account-manager/account-manager.module';
import { CancelReasonModule } from './modules/cancel-reason/cancel-reason.module';
import { LocationModule } from './modules/location/location.module';
import { FaqModule } from './modules/faq/faq.module';
import { FareModule } from './modules/fare/fare.module';
import { IncentivesModule } from './modules/incentives/incentives.module';
import { PromoModule } from './modules/promo/promo.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CronModule } from './modules/cron/cron.module';
import { RedisRepositoryModule } from './modules/redis/redis-repo.module';
import { RidesModule } from './modules/rides/rides.module';
import { StatsModule } from './modules/stats/stats.module';
import { GoogleMapsApiModule } from './modules/google-maps-api/google-maps-api.module';
import { TripsService } from './services/trips/trips.service';

@Module({
    imports: [
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        UsersModule,
        AuthModule,
        HealthModule,
        DatabaseModule,
        VehicleModule,
        LicenseModule,
        PaymentModule,
        // ReferralModule,
        SettingsModule,
        AccountManagerModule,
        FareModule,
        CancelReasonModule,
        IncentivesModule,
        LocationModule,
        PromoModule,
        FaqModule,
        RedisRepositoryModule,
        NotificationsModule,
        CronModule,RidesModule,
        StatsModule,
        GoogleMapsApiModule,
    ],
    controllers: [AppController],
    providers: [
        AppService,
        {
            provide: APP_GUARD,
            useClass: JwtGuard,
        },
        {
            provide: APP_GUARD,
            useClass: PermissionsGuard,
        },
        {
            provide: APP_GUARD,
            useClass: VerificationGuard,
        },
        TripsService,
        // {
        //     provide: APP_GUARD,
        //     useClass: InfoCompleteGaurd,
        // },
    ],
})
export class AppModule {}
