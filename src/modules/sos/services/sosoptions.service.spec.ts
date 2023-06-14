import { Test, TestingModule } from '@nestjs/testing';
import { SosOptionsService } from './sosoptions.service';

describe('SosoptionsService', () => {
    let service: SosOptionsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [SosOptionsService],
        }).compile();

        service = module.get<SosOptionsService>(SosOptionsService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
