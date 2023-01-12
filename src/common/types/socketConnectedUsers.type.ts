import { User } from "@prisma/client";

export type SocketConnectedUser = {
    user:User,
    latitude?:string,
    longtitude?:string
    
  };