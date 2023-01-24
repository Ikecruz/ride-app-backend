import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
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

    @Get("/paginated")
    @HttpCode(HttpStatus.OK)
    @ApiQuery({
        name: 'next_cursor',
    })
    @ApiQuery({
        name: 'sort',
    })
    @ApiQuery({
        name: 'direction',
    })
    @ApiQuery({
        name: 'filter'
    })
    listPaginated(@Query() query){
        return this.countriesService.listPaginated(query)
    }
}
