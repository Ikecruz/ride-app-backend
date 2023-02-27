

export type SocketUsers= {
    id:number,
    socket_id:string,
    location?:{
      latitude:number,
      longitude:number
    },
    driverScore?:number
    role:'driver'|'rider'
    is_online:boolean,
    max_distance:number
  };

  export type RequestRoom= {
    id: number;
    current_driver_id:number,
    rider_id:number,
    next_driver_ids:string[]
}