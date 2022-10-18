import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordHash } from './password.hash';
import { GoogleStrategy } from './strategies/google.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';

@Global()
@Module({
  imports: [
    JwtModule.register({}),
  ],
  providers: [AuthService, JwtStrategy, PasswordHash,GoogleStrategy],
  exports: [AuthService, PasswordHash],
  controllers: [AuthController]
})
export class AuthModule {}
