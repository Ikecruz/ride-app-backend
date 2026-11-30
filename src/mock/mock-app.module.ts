import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { MockController } from './mock.controller';
import { MockJwtGuard } from './mock-jwt.guard';

@Module({
    imports: [
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'local-dev-secret',
            signOptions: { expiresIn: '1h' },
        }),
    ],
    controllers: [MockController],
    providers: [MockJwtGuard],
})
export class MockAppModule {}
