import { Distance } from "@googlemaps/google-maps-services-js";
import { Coordinate } from "src/modules/location/dtos/create-location.dto";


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

export type RidesMeta = {
    origin_address: string;
    destination_address: string;
    duration_in_words: string;
    duration: number;
    distance: Distance;
    price: number;
    destination_coords: Coordinate;
    pickup_coords:Coordinate
};