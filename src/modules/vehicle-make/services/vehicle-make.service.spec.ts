import { Test, TestingModule } from '@nestjs/testing';
import { VehicleMakeService } from './vehicle-make.service';

describe('VehicleMakeService', () => {
  let service: VehicleMakeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [VehicleMakeService],
    }).compile();

    service = module.get<VehicleMakeService>(VehicleMakeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
