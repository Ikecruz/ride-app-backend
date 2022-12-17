import {
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Query
} from '@nestjs/common';
import { CountriesService } from '../services/countries.service';

@Controller('countries')
export class CountriesController {
    constructor(private readonly countriesService: CountriesService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    list(@Query() query) {
        console.log(query);
        return this.countriesService.list();
    }
}
