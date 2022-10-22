import { Global, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { RolesController } from './controllers/role.controller';
import { PasswordHash } from './password.hash';
import { RolesService } from './roles.service';
import { JwtStrategy } from './strategies/jwt.strategy';

@Global()
@Module({
    imports: [JwtModule.register({})],
    providers: [AuthService, JwtStrategy, PasswordHash, RolesService],
    exports: [AuthService, PasswordHash],
    controllers: [AuthController, RolesController],
})
export class AuthModule {}
