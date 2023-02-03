import { Client } from "@googlemaps/google-maps-services-js";
import { Global, Module } from "@nestjs/common";
import { GoogleMapsApiService } from "./services/google-maps-api/google-maps-api.service";

@Global()
@Module({
  providers: [GoogleMapsApiService],
  exports: [GoogleMapsApiService],
})
export class GoogleMapsApiModule {
  static async forRoot() {
    const client = new Client({})

    return {
      module: GoogleMapsApiModule,
      providers: [
        {
          provide: GoogleMapsApiService,
          useValue: new GoogleMapsApiService(client),
        },
      ],
    };
  }
}