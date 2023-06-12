import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
    UploadedFile,
    UseInterceptors,
} from '@nestjs/common';
import { SosService } from '../services/sos.service';
import { ApiQuery } from '@nestjs/swagger';
import { query } from 'express';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FileInterceptorConfig } from 'src/common/interceptors/file.interceptor.config';
import { AUDIO_MIME_TYPE, IMAGE_MIME_TYPE } from 'src/common/types/mime.types';
import { CreateSoSDto } from '../dto/create-sos.dto';
import { UpdateSoSDto } from '../dto/update-sos.dto';

@Controller('sos')
export class SosController {
    constructor(private readonly sosService: SosService) {}

    @Post()
    @UseInterceptors(
        FileInterceptor(
            'audio',
            new FileInterceptorConfig(
                AUDIO_MIME_TYPE,
                './uploads/audios',
            ).createMulterOptions(),
        ),
    )
    async create(
        @Body() dto: CreateSoSDto,
        @UploadedFile() audio: Express.Multer.File,
    ) {
        console.log(audio);

        return this.sosService.create(dto, audio);
    }

    @Get()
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
        name: 'filter',
    })
    async list(@Req() req, @Query() query) {
        return this.sosService.list(req, query);
    }

    @Get('/:id')
    find(@Param('id') id: string) {
        return this.sosService.findOne(+id);
    }

    @Patch('/:id')
    @UseInterceptors(
        FileInterceptor(
            'audio',
            new FileInterceptorConfig(
                AUDIO_MIME_TYPE,
                './uploads/audios',
            ).createMulterOptions(),
        ),
    )
    update(
        @Param('id') id: string,
        @Body() dto: UpdateSoSDto,
        @UploadedFile() audio: Express.Multer.File,
    ) {
        return this.sosService.update(+id, dto, audio);
    }
}
