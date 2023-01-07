import * as dotenv from 'dotenv'; // see https://github.com/motdotla/dotenv#how-do-i-use-dotenv-with-import
dotenv.config();

export default () => ({
    app: {
        environment:
            process.env.APP_ENV === 'production'
                ? 'production'
                : process.env.APP_ENV,
        port: parseInt(process.env.APP_PORT, 10) || 3000,
        host: 'localhost',
        name: process.env.APP_NAME || 'Ride App',
    },
    db: {
        default: {
            host: process.env.DB_HOST,
            port: parseInt(process.env.DB_PORT, 10) || 5432,
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
            name: process.env.DB_NAME,
            db_url: process.env.DATABASE_URL,
        },
    },
    jwt: {
        access: {
            secret: process.env.JWT_SECRET,
            signInOptions: {
                expiresIn: process.env.JWT_EXPIRES_IN_SECONDS,
            },
        },
    },
    twilio: {
        auth_token: process.env.TWILIO_AUTH_TOKEN,
        account_sid: process.env.TWILIO_ACCOUNT_SID,
        phone_number: process.env.TWILIO_PHONE_NUMBER,
    },
    mail: {
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        user: process.env.EMAIL_USER,
        password: process.env.EMAIL_PASSWORD,
    },
    encryption: {
        password: process.env.ENCRYPTION_PASSWORD,
    },
});
