import {
    INestApplication,
    Injectable,
    Logger,
    OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { Redis } from 'ioredis';
import { createPrismaRedisCache } from 'prisma-redis-middleware';

@Injectable()
export class OrmService extends PrismaClient implements OnModuleInit {
    private readonly logger = new Logger(OrmService.name);
    private readonly cacheMiddleware: any;

    constructor(private readonly configService: ConfigService) {
        super();
        this.cacheMiddleware = this.createCacheMiddleware();
    }

    async onModuleInit() {
        // this.useCacheMiddleware();
        await this.connectToDatabase();
    }

    async enableShutdownHooks(app: INestApplication) {
        this.handleBeforeExit(app);
    }

    private createCacheMiddleware() {
        const redisClient = new Redis(
            this.configService.get('redis.redis_url'),
        );
        return createPrismaRedisCache({
            models: [
                { model: 'User', excludeMethods: ['findMany'] },
                { model: 'Country' },
                { model: 'State' },
                { model: 'City' },
                // { model: 'Location' }, 
                { model: 'Role' },
                { model: 'Permission' },
                { model: 'Bank' },
                { model: 'BankAccount' },
                { model: 'Setting' },
                { model: 'Promo' },
                { model: 'CancelReason' },
                { model: 'Faq' },
                { model: 'Location' },
                { model: 'Discount' },
                { model: 'CredibilityScore' },
                { model: 'TermsOfService' },
                { model: 'MailTemplate' },
                { model: 'SupportCategory' },
                { model: 'SupportQuestion' },
                { model: 'Review' },
                { model: 'Message' },
                { model: 'Otp' },
                { model: 'Vehicle' },
                { model: 'VehicleBrand' },
                { model: 'VehicleType' },
                { model: 'License' },
                { model: 'Referral' },
                { model: 'AccountManagement' },
                { model: 'Supervisor' },
                { model: 'Fare' },
                { model: 'NightFare' },
                { model: 'PeakFare' },
                { model: 'Incentive' },
                { model: 'Notification' },
                { model: 'UserNotification' },
                { model: 'Transaction' },
                { model: 'Trip' },
                { model: 'RideRequest' },
                { model: 'TripFare' },
                { model: 'WithdrawalRequests' },
                { model: 'DiscountUsers' },
                { model: 'TimeOnline' },
                { model: 'DriverPromo' },
            ],
            storage: {
                type: 'redis',
                options: {
                    client: redisClient,
                    invalidation: { referencesTTL: 86400 },
                    // log: this.logger,
                },
            },
            cacheTime: 86400,
            excludeModels: [],
            excludeMethods: ['count', 'groupBy'],
            onHit: (key) => this.logger.log('hit', key),
            onMiss: (key) => this.logger.log('miss', key),
            onError: (key) => this.logger.log('error', key),
        });
    }

    private useCacheMiddleware() {
        this.$use(this.cacheMiddleware);
    }

    private async connectToDatabase() {
        await this.$connect();
    }

    private handleBeforeExit(app: INestApplication) {
        this.$on('beforeExit', async () => {
            await app.close();
        });
    }
}
