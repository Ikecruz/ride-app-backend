import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {  UploadApiResponse, v2 } from 'cloudinary';
import toStream = require('buffer-to-stream');
@Injectable()
export class CloudinaryService {
    async uploadImage(
        file: Express.Multer.File,
    ): Promise<UploadApiResponse > {
        return new Promise((resolve, reject) => {
            console.log(file.path)
           return v2.uploader.upload(file.path,{folder:'vehicle_images'},((err,val)=>{
            if(err) reject(err)
            resolve(val)
           }))
    })
}
    async uploadManyImages(files:Array<Express.Multer.File>):Promise<Array<(UploadApiResponse )>>{
        let promises:Array<Promise<UploadApiResponse>> = [];
        for (var i = 0; i < files.length; i++) {
            promises.push(this.uploadImage(files[i]))
        }
        return Promise.all(promises)
    }
}
