import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { VERIFIED } from '../decorators/bypass-verification.decorator';
import { AuthService } from '../services/auth.service';

@Injectable()
export class VerificationGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private authService: AuthService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        console.log("sadasdas")

        const isVerified = this.reflector.getAllAndOverride<boolean>(VERIFIED, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (isVerified) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();
        const hasBeenVerified = await this.authService.isProviderVerified(
            user.sub,
        );
        if (hasBeenVerified) {
            return true;
        }

        throw new UnauthorizedException("Your account is not verified.");
    }
}
