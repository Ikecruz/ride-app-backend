import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { json, urlencoded } from 'express';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as request from 'supertest';
import { MockAppModule } from '../src/mock/mock-app.module';

describe('local mock api', () => {
    let app: INestApplication;
    const dbPath = path.join(os.tmpdir(), `ride-mock-${process.pid}.json`);

    beforeAll(async () => {
        fs.rmSync(dbPath, { force: true });
        process.env.MOCK_DB_PATH = dbPath;
        const moduleRef = await Test.createTestingModule({
            imports: [MockAppModule],
        }).compile();
        app = moduleRef.createNestApplication();
        app.setGlobalPrefix('api/v1');
        app.use(json({ limit: '1mb' }));
        app.use(urlencoded({ extended: true }));
        app.useGlobalPipes(
            new ValidationPipe({ whitelist: true, transform: true }),
        );
        await app.init();
    });

    afterAll(async () => {
        await app.close();
        fs.rmSync(dbPath, { force: true });
    });

    async function login(email = 'rider@example.com', password = 'password123') {
        return request(app.getHttpServer())
            .post('/api/v1/auth/login')
            .send({ provider: 'email', email, password });
    }

    it('logs in a demo rider', async () => {
        const response = await login();
        expect(response.status).toBe(200);
        expect(response.body.accessToken).toEqual(expect.any(String));
        expect(response.body.user.email).toBe('rider@example.com');
        expect(response.body.user.password).toBeUndefined();
        expect(response.body.user.account_balance).toBe(50);
    });

    it('rejects a wrong password', async () => {
        const response = await login('rider@example.com', 'not-the-password');
        expect(response.status).toBe(401);
        expect(response.body.message).toBe('Invalid credentials');
    });

    it('rejects an unknown account', async () => {
        const response = await login('nobody@example.com', 'password123');
        expect(response.status).toBe(401);
        expect(response.body.message).toBe('Invalid credentials');
    });

    it('loads trips for an authenticated user', async () => {
        const auth = await login();
        const response = await request(app.getHttpServer())
            .get('/api/v1/trips')
            .set('Authorization', `Bearer ${auth.body.accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);
        expect(response.body[0]).toEqual(
            expect.objectContaining({
                pickup: expect.any(String),
                destination: expect.any(String),
                fare: expect.any(Number),
            }),
        );
    });

    it('credits the mock balance and profile updates stick', async () => {
        const auth = await login();
        const token = auth.body.accessToken;

        const credit = await request(app.getHttpServer())
            .post('/api/v1/payments/credits')
            .set('Authorization', `Bearer ${token}`)
            .send({ amount: 25 });
        expect(credit.status).toBe(201);
        expect(credit.body.account_balance).toBe(75);
        expect(credit.body.transaction.type).toBe('credit');

        const profile = await request(app.getHttpServer())
            .patch('/api/v1/auth/profile')
            .set('Authorization', `Bearer ${token}`)
            .send({ first_name: 'Rae' });
        expect(profile.status).toBe(200);
        expect(profile.body.first_name).toBe('Rae');

        const stored = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        const rider = stored.users.find(
            (user) => user.email === 'rider@example.com',
        );
        expect(rider.account_balance).toBe(75);
        expect(rider.first_name).toBe('Rae');
        expect(
            stored.transactions.some(
                (entry) => entry.user_id === rider.id && entry.amount === 25,
            ),
        ).toBe(true);
    });
});
