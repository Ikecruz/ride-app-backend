import { Module } from '@nestjs/common';
import { ConversationService } from './services/conversation.service';
import { ConversationController } from './controllers/conversation.controller';
import { AccountManagerModule } from '../account-manager/account-manager.module';

@Module({
    imports:[AccountManagerModule],
    providers:[ConversationService],
    controllers:[ConversationController]
})
export class ConversationModule {}
