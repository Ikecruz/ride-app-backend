export default () => ({
    app: {
        environment:
            process.env.NODE_ENV === 'production'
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
    twilio:{
        TWILIO_AUTH_TOKEN:process.env.TWILIO_AUTH_TOKEN,
        TWILIO_ACCOUNT_SID:process.env.TWILIO_ACCOUNT_SID,
        TWILIO_PHONE_NUMBER:process.env.TWILIO_PHONE_NUMBER
    }
});
