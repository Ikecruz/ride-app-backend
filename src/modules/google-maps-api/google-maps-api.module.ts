import { Client } from "@googlemaps/google-maps-services-js";
import { Global, Module, Provider } from "@nestjs/common";
import { GOOGLE_CLIENT } from "src/common/constants/constants";

@Global()
@Module({
})
export class GoogleMapsApiModule {
  static async forRoot() {
    const client = new Client({})
    const googleProvider:Provider ={
      useValue:client,
      provide:GOOGLE_CLIENT
    }
    return {
      module: GoogleMapsApiModule,
      providers: [
        googleProvider
      ],
      global:true,
      exports:[googleProvider]
    };
  }
}