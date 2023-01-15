import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Query,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { identity } from 'rxjs';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreateFareDto } from '../dto/create-fare.dto';
import { CreatePeakFareDto } from '../dto/create-peak-fare.dto';
import { UpdateFareDto } from '../dto/update-fare.dto';
import { FareService } from '../services/fare.service';

@Controller('fare')
export class FareController {
    constructor(private readonly fareService: FareService) {}

    @Post()
    @Permissions('create-fares')
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createFareDto: CreateFareDto) {
        return this.fareService.create(createFareDto);
    }

    @Get()
    @Permissions('browse-fares')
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
    list(@Query() query) {
        return this.fareService.list(query);
    }

    @Get(':id')
    @Permissions('read-fares')
    @HttpCode(HttpStatus.FOUND)
    getOne(@Param('id') id: string) {
        return this.fareService.findOne(+id);
    }

    @Patch(':id')
    @Permissions('update-fares')
    @HttpCode(HttpStatus.OK)
    update(@Param('id') id, @Body() updateFareDto: UpdateFareDto) {
        return this.fareService.update(+id, updateFareDto);
    }

    @Delete(':id')
    @Permissions('delete-fares')
    @HttpCode(HttpStatus.GONE)
    delete(@Param('id') id: string) {
        return this.fareService.delete(+id);
    }
}
