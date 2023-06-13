import { v2 as Cloudinary } from 'cloudinary';
import configs from 'configs';
import { CLOUDINARY } from 'src/common/constants/constants';

export const MediaProvider = {
    provide: CLOUDINARY,
    useFactory: () => {
        return Cloudinary.config({
            cloud_name: configs().cloudinary.cloud_name,
            api_key: configs().cloudinary.api_key,
            api_secret: configs().cloudinary.api_secret,
        });
    },
};
