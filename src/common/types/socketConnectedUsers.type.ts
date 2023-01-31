

export type SocketConnectedUser = {
    id:number,
    location?:{
      latitude:number,
      longitude:number
    }
    role:'rider'|'driver'
  };