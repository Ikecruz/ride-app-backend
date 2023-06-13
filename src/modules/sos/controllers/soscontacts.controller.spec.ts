import { Test, TestingModule } from '@nestjs/testing';
import { SoscontactsController } from './soscontacts.controller';

describe('SoscontactsController', () => {
    let controller: SoscontactsController;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [SoscontactsController],
        }).compile();

        controller = module.get<SoscontactsController>(SoscontactsController);
    });

    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
});
