import {  Client} from '@googlemaps/google-maps-services-js';
import { Injectable } from '@nestjs/common';

@Injectable()
export class GoogleMapsApiService {
  private client:Client;

  constructor(client:Client) {
    this.client = client;
  }

  getClient() {
    return this.client;
  }
}