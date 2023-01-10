import { UseFilters } from "@nestjs/common";
import { WebSocketGateway } from "@nestjs/websockets";
import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from "@nestjs/websockets/interfaces";
import { Socket } from "socket.io";
import { AuthService } from "src/modules/auth/services/auth.service";
import { WsCatchAllFilter } from "../exceptions/ws-catch-all.filter";
import { SocketWithAuth } from "src/common/types/socketWithAuth.type";
@UseFilters(new WsCatchAllFilter())
@WebSocketGateway({
    namespace:'rides'
})
export class RidesGateway implements OnGatewayInit,OnGatewayDisconnect,OnGatewayConnection {
    afterInit(server: any) {
      
    }
    handleDisconnect(client: any) {
      
    }
    async handleConnection(client:SocketWithAuth) {
      console.log(client.user);
      
    }

}