import { Module } from '@nestjs/common';
import { AccountManagerService } from './services/account-manager.service';

@Module({
    exports:[AccountManagerService],
    providers:[AccountManagerService]
})
export class AccountManagerModule {}
