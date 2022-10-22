import { Module, ValidationPipe } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import configuration from '../configs';
import { UsersModule } from './modules/users/users.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { JwtGuard } from './modules/auth/guards/jwt.guard';
import { DatabaseModule } from './database/database.module';
import { PermissionsGuard } from './modules/auth/guards/permission.guard';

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
        // {
        //     provide: APP_PIPE,
        //     useClass: ValidationPipe,
        // },
    ],
})
export class AppModule {}
