import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { UploadApiResponse, v2 } from 'cloudinary';
import toStream = require('buffer-to-stream');
@Injectable()
export class MediaService {
    async uploadImage(
        file: Express.Multer.File,
        folder: string,
    ): Promise<UploadApiResponse> {
        return new Promise((resolve, reject) => {
            console.log(file.path);
            return v2.uploader.upload(file.path, { folder }, (err, val) => {
                if (err) reject(err);
                resolve(val);
            });
        });
    }
    async uploadManyImages(
        files: Array<Express.Multer.File>,
        folder: string,
    ): Promise<Array<UploadApiResponse>> {
        let promises: Array<Promise<UploadApiResponse>> = [];
        for (var i = 0; i < files.length; i++) {
            promises.push(this.uploadImage(files[i], folder));
        }
        return Promise.all(promises);
    }
}
