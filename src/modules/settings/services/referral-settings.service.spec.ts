import { Test, TestingModule } from '@nestjs/testing';
import { ReferralSettingsService } from './referral-settings.service';

describe('ReferralSettingsService', () => {
  let service: ReferralSettingsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReferralSettingsService],
    }).compile();

    service = module.get<ReferralSettingsService>(ReferralSettingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
