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
} from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreatePeakFareDto } from '../dto/create-peak-fare.dto';
import { UpdatePeakFareDto } from '../dto/update-peak-fare.dto';
import { PeakFareService } from '../services/peak-fare.service';

@Controller('peak-fare')
export class PeakFareController {
    constructor(private readonly peakFareService: PeakFareService) {}
    @Post()
    @Permissions('create-fares')
    @HttpCode(HttpStatus.CREATED)
    create(@Body() createPeakFareDto: CreatePeakFareDto) {
        return this.peakFareService.create(createPeakFareDto);
    }

    @Get()
    @Permissions('browse-fares')
    @HttpCode(HttpStatus.OK)
    list() {
        return this.peakFareService.list();
    }

    @Get(':id')
    @Permissions('read-fares')
    @HttpCode(HttpStatus.FOUND)
    find(@Param('id') id: string) {
        return this.peakFareService.findOne(+id);
    }

    @Patch(':id')
    @Permissions('update-fares')
    @HttpCode(HttpStatus.OK)
    update(
        @Param('id') id: number,
        @Body() updatePeakFareDto: UpdatePeakFareDto,
    ) {
        return this.peakFareService.update(+id, updatePeakFareDto);
    }

    @Delete(':id')
    @Permissions('delete-fares')
    @HttpCode(HttpStatus.OK)
    delete(@Param('id') id: string) {
        return this.peakFareService.delete(+id);
    }
}
