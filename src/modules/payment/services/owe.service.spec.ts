import { Test, TestingModule } from '@nestjs/testing';
import { OweService } from './owe.service';

describe('OweService', () => {
    let service: OweService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [OweService],
        }).compile();

        service = module.get<OweService>(OweService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
