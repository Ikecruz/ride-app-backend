import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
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
import { FileInterceptor } from '@nestjs/platform-express';
import { FileInterceptorConfig } from 'src/common/interceptors/file.interceptor.config';
import { AUDIO_MIME_TYPE } from 'src/common/types/mime.types';
import { CreateSoSDto } from '../dto/create-sos.dto';
import { UpdateSoSDto } from '../dto/update-sos.dto';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { permissions } from 'src/modules/auth/permissions';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';

@Controller('sos')
export class SosController {
    constructor(private readonly sosService: SosService) {}

    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS.BROWSE)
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
    @Get()
    async list(@Req() req, @Query() query) {
        return this.sosService.list(req, query);
    }

    @UseInterceptors(
        FileInterceptor(
            'audio',
            new FileInterceptorConfig(
                AUDIO_MIME_TYPE,
                './uploads/audios',
            ).createMulterOptions(),
        ),
    )
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS.CREATE)
    @Post()
    async create(
        @Body() dto: CreateSoSDto,
        @UploadedFile() audio: Express.Multer.File,
        @AuthUser() user: User,
    ) {
        return this.sosService.create(dto, user.id, audio);
    }

    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS.READ)
    @Get(':id')
    find(@Param('id') id: string) {
        return this.sosService.findOne(+id);
    }

    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS.UPDATE)
    @Patch(':id')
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
