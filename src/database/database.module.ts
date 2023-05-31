import { Global, Module } from '@nestjs/common';
import { OrmService } from './orm.service';
import { PaginationService } from './pagination.service';
import { RedisRepositoryModule } from 'src/modules/redis/redis-repo.module';

@Global()
@Module({
    providers: [OrmService, PaginationService],
    imports: [],
    exports: [OrmService, PaginationService],
})
export class DatabaseModule {}
