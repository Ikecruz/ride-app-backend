import { Test, TestingModule } from '@nestjs/testing';
import { OweNotificationService } from './owe-notification.service';

describe('OweNotificationService', () => {
  let service: OweNotificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [OweNotificationService],
    }).compile();

    service = module.get<OweNotificationService>(OweNotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
