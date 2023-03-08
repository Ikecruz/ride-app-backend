import { Injectable } from "@nestjs/common";
import { ChatMessage, ChatUser } from "src/common/types/socketChatUser.type";
import { SocketWithAuth } from "src/common/types/socketWithAuth.type";
import { OrmService } from "src/database/orm.service";
import { ChatRoomRepository } from "../redis/repository/chat-room.repository";
import { CreateMessageDto } from "./dtos/create-message.dto";

@Injectable()
export class ChatService {

    constructor (
        private readonly ormService: OrmService,
        private readonly chatRoomRepository: ChatRoomRepository
    ) {}

    async connect ( client: SocketWithAuth ) {

        const user: ChatUser = {
            id: client.user.id,
            socket_id: client.id
        }

        const userExists = await this.chatRoomRepository.get(user.id)

        if (userExists) return user;

        await this.chatRoomRepository.push(user)

        return user

    }

    async disconnect(client: SocketWithAuth) {
        const user = await this.chatRoomRepository.get(client.user.id);

        if (!user) return;

        await this.chatRoomRepository.delete(user.id);

        return;
    }

    async create ( data: ChatMessage, user_id: number ) {

        const recipient = await this.chatRoomRepository.get(data.recipient_id)

        const message = await this.ormService.message.create({
            data: {
                sender_id: user_id,
                recipient_id: data.recipient_id,
                content: data.content
            },
        })

        return {
            recipient,
            message
        }

    }

    async list ( user_id: number, recipient_id: number ) {

        const messages = await this.ormService.message.findMany({
            where: {
                OR: [
                    { 
                        recipient_id: recipient_id,
                        sender_id: user_id,
                    },
                    {
                        recipient_id: user_id,
                        sender_id: recipient_id
                    }
                ]
            }
        })

        return messages;

    }

}