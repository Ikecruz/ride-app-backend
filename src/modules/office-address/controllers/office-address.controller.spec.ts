import { Test, TestingModule } from '@nestjs/testing';
import { OfficeAddressController } from './office-address.controller';

describe('OfficeAddressController', () => {
  let controller: OfficeAddressController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OfficeAddressController],
    }).compile();

    controller = module.get<OfficeAddressController>(OfficeAddressController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
