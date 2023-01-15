import {
    Controller,
    Get,
    HttpCode,
    HttpException,
    HttpStatus,
    Query,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { CitiesService } from '../services/cities.service';

@Controller('cities')
export class CitiesController {
    constructor(private readonly citiesService: CitiesService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @ApiQuery({ name: 'state_id' })
    list(@Query() query) {
        if (!query.length && !query.state_id) {
            throw new HttpException(
                'You need to provide state_id as query parameter',
                HttpStatus.BAD_REQUEST,
            );
        }
        console.log(query);
        return this.citiesService.list(query);
    }
}
