import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { CreateLocationDto } from "../dtos/create-location.dto";
import { LocationServices } from "../services/location.service";

@Controller('locations')
export class LocationController {

    constructor(private locationService: LocationServices){}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createLocationDto: CreateLocationDto){
        return this.locationService.create(createLocationDto)
    }


}