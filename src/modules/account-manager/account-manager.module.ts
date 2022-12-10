import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AccountManagerService } from './services/account-manager.service';

@Module({
    exports: [AccountManagerService],
    providers: [AccountManagerService],
    imports: [AuthModule],
})
export class AccountManagerModule {}
