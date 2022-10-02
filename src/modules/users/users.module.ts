import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  providers: [UsersService],
  imports: [ TypeOrmModule.forFeature([ UserEntity ]) ],
  controllers: [UsersController],
  exports: [],
})

export class UsersModule { }