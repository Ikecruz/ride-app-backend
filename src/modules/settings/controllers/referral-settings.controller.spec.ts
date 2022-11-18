import { Test, TestingModule } from '@nestjs/testing';
import { ReferralSettingsController } from './referral-settings.controller';

describe('ReferralSettingsController', () => {
  let controller: ReferralSettingsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReferralSettingsController],
    }).compile();

    controller = module.get<ReferralSettingsController>(ReferralSettingsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
