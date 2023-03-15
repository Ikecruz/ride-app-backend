import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
    MulterModuleOptions,
    MulterOptionsFactory,
} from '@nestjs/platform-express';
import { diskStorage } from 'multer';

// @Injectable()
export class FileInterceptorConfig implements MulterOptionsFactory {
    constructor(private readonly destination?: string) {}

    createMulterOptions(): MulterModuleOptions {
        return {
            storage: diskStorage({
                destination: this.destination,
                filename: (_req, _file, callback) => {
                    callback(null, 'photo' + Date.now() + '.png');
                },
            }),
            fileFilter: (_, file, callback) => {
                const allowedTypes = [
                    'image/png',
                    'image/jpeg',
                    'image/jpg',
                    'image/gif',
                ];
                if (allowedTypes.includes(file.mimetype)) {
                    callback(null, true);
                } else {
                    callback(
                        new HttpException(
                            `Unsupported file type ${file.mimetype}`,
                            HttpStatus.BAD_REQUEST,
                        ),
                        false,
                    );
                }
            },
        };
    }
}
