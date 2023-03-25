import { Injectable } from '@nestjs/common';
import { UploadApiResponse, v2 } from 'cloudinary';

@Injectable()
export class MediaService {
    async uploadImage(
        file: Express.Multer.File,
        folder: string,
    ): Promise<UploadApiResponse> {
        const result = await v2.uploader.upload(file.path, { folder });
        return result;
    }

    async uploadManyImages(
        files: Array<Express.Multer.File>,
        folder: string,
    ): Promise<Array<UploadApiResponse>> {
        return Promise.all(files.map((file) => this.uploadImage(file, folder)));
    }
}
