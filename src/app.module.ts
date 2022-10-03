import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from '../configs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from './database/database.module';
import { OrmService } from './database/orm.service';
import { UsersModule } from './modules/users/users.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './modules/auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forRootAsync({
            imports: [DatabaseModule],
            inject: [OrmService],
            useFactory: (ormService: OrmService) => ormService.getDefault,
        }),
        ConfigModule.forRoot({
            load: [configuration],
            isGlobal: true,
        }),
        UsersModule,
        HealthModule,
        AuthModule,
    ],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
