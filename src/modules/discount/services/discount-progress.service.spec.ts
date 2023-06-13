import { Test, TestingModule } from '@nestjs/testing';
import { DiscountProgressService } from './discount-progress.service';

describe('DiscountProgressService', () => {
    let service: DiscountProgressService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [DiscountProgressService],
        }).compile();

        service = module.get<DiscountProgressService>(DiscountProgressService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
