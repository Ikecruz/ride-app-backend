import { Test, TestingModule } from '@nestjs/testing';
import { SosoptionsController } from './sosoptions.controller';

describe('SosoptionsController', () => {
    let controller: SosoptionsController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [SosoptionsController],
        }).compile();

        controller = module.get<SosoptionsController>(SosoptionsController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
