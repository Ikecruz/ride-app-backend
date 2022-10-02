import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import configuration from '../configs';
import { TypeOrmModule, TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return {
          type: configService.get('db.default.type'),
          host: configService.get('db.default.host'),
          port: parseInt(configService.get('db.default.port')),
          username: configService.get('db.default.username'),
          password: configService.get('db.default.password'),
          database: configService.get('db.default.name'),
          entities: ['**/*.entity{.ts,.js}'],
          migrationsTableName: 'migration',
          migrations: ['src/database/migrations/*.ts'],
          synchronize: true,
          ssl: false,
        } as TypeOrmModuleAsyncOptions;
      },
    }),
    ConfigModule.forRoot({
      load: [configuration],
      isGlobal: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
