import {
    Controller,
    Get,
    HttpCode,
    HttpException,
    HttpStatus,
    Query,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { StatesService } from '../services/states.service';

@Controller('states')
export class StatesController {
    constructor(private readonly statesService: StatesService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @ApiQuery({ name: 'country_id' })
    list(@Query() query) {
        if (!query.length && !query.country_id) {
            throw new HttpException(
                'You need to provide country_id as query parameter',
                HttpStatus.BAD_REQUEST,
            );
        }
        return this.statesService.list(query);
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
        return this.statesService.listPaginated(query)
    }
}
