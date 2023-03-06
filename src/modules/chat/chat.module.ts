import { Module } from "@nestjs/common";
import { ChatGateway } from "src/modules/chat/chat.gateway";

@Module({
    providers: [ChatGateway],
    controllers: []
})
export class ChatModule {}