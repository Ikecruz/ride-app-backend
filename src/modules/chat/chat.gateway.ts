import { UseFilters, UsePipes, ValidationPipe } from "@nestjs/common";
import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Namespace } from "socket.io";
import { SocketWithAuth } from "src/common/types/socketWithAuth.type";
import { BadRequestTransformationFilter } from "src/modules/socket/exceptions/ws-catch-all.filter";

@UseFilters(new BadRequestTransformationFilter())
@UsePipes(new ValidationPipe())
@WebSocketGateway({
    namespace: 'chats',
    cors: {
        origin: '*',
        allowedHeaders: '*',
        methods: '*',
    },
})
export class ChatGateway implements OnGatewayInit, OnGatewayDisconnect ,OnGatewayConnection{

    constructor (

    ) {}

    @WebSocketServer()
    io: Namespace;
    afterInit(server: any) {}


    handleDisconnect(client: any) {}

    async handleConnection(client: SocketWithAuth) {
        console.log(client)
    }

    @SubscribeMessage('sendMessage')
    async handleUpdateLocation(
        @MessageBody() data,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        console.log(client)
        return "Hey"
    }



}