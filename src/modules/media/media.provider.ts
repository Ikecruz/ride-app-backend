import { v2 } from 'cloudinary';
import { CLOUDINARY } from 'src/common/constants/constants';

export const MediaProvider = {
    provide: CLOUDINARY,
    useFactory: () => {
        return v2.config({
            cloud_name: 'example-cloud',
            api_key: 'redacted',
            api_secret: 'redacted',
        });
    },
};
