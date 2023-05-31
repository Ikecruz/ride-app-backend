import { Test, TestingModule } from '@nestjs/testing';
import { OweController } from './owe.controller';

describe('OweController', () => {
    let controller: OweController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [OweController],
        }).compile();

        controller = module.get<OweController>(OweController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
