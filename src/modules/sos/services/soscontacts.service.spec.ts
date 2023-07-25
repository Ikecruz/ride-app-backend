import { Test, TestingModule } from '@nestjs/testing';
import { SosContactsService } from './soscontacts.service';

describe('SoscontactsService', () => {
    let service: SosContactsService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [SosContactsService],
        }).compile();

        service = module.get<SosContactsService>(SosContactsService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});
