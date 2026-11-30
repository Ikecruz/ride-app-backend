import * as dotenv from 'dotenv';

dotenv.config();

async function bootstrapMock() {
    const { NestFactory } = await import('@nestjs/core');
    const { ValidationPipe } = await import('@nestjs/common');
    const { json, urlencoded } = await import('express');
    const { MockAppModule } = await import('./mock/mock-app.module');

    const app = await NestFactory.create(MockAppModule);
    const prefix = process.env.GLOBAL_URL_PREFIX || 'api/v1';
    app.setGlobalPrefix(prefix);
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ limit: '50mb', extended: true }));
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            transform: true,
        }),
    );
    app.enableCors({
        origin: process.env.CORS_ORIGIN || '*',
        methods:
            process.env.CORS_METHODS || 'GET,HEAD,PUT,PATCH,POST,DELETE',
    });

    const port = parseInt(process.env.APP_PORT || '3010', 10);
    await app.listen(port);
}

async function bootstrapReal() {
    const { ConfigService } = await import('@nestjs/config');
    const { NestFactory } = await import('@nestjs/core');
    const { AppModule } = await import('./app.module');
    const { SwaggerModule, DocumentBuilder } = await import('@nestjs/swagger');
    const { OrmService } = await import('./database/orm.service');
    const { ValidationPipe } = await import('@nestjs/common');
    const { json, urlencoded } = await import('express');
    const { SentryService } = await import('@ntegral/nestjs-sentry');
    const { SocketIOAdapter } = await import(
        './modules/socket/adapters/socket-io.adapter'
    );

    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    app.setGlobalPrefix(configService.get('app.global_url_prefix'));
    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ limit: '50mb', extended: true }));

    const config = new DocumentBuilder()
        .setTitle(configService.get('app.name'))
        .setDescription(`V1 API description`)
        .setVersion('1.0')
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api', app, document);

    const ormService = app.get(OrmService);
    await ormService.enableShutdownHooks(app);

    app.useGlobalPipes(
        new ValidationPipe({
            disableErrorMessages: false,
        }),
    );
    app.useLogger(SentryService.SentryServiceInstance());
    app.useWebSocketAdapter(new SocketIOAdapter(app, configService));
    app.enableCors({
        origin: configService.get('cors.origin'),
        methods: configService.get('cors.methods'),
    });

    const port = configService.get<number>('app.port');
    await app.listen(port);
}

if (process.env.MOCK_DB !== 'false') {
    bootstrapMock();
} else {
    bootstrapReal();
}
