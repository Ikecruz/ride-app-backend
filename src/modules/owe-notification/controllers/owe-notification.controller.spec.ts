import { Test, TestingModule } from '@nestjs/testing';
import { OweNotificationController } from './owe-notification.controller';

describe('OweNotificationController', () => {
  let controller: OweNotificationController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OweNotificationController],
    }).compile();

    controller = module.get<OweNotificationController>(OweNotificationController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
