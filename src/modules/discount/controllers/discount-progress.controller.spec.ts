import { Test, TestingModule } from '@nestjs/testing';
import { DiscountProgressController } from './discount-progress.controller';

describe('DiscountProgressController', () => {
    let controller: DiscountProgressController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [DiscountProgressController],
        }).compile();

        controller = module.get<DiscountProgressController>(
            DiscountProgressController,
        );
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
