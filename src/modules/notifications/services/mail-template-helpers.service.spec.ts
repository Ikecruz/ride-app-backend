import { Test, TestingModule } from '@nestjs/testing';
import { MailTemplateHelpersService } from './mail-template-helpers.service';

describe('MailTemplateHelpersService', () => {
  let service: MailTemplateHelpersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MailTemplateHelpersService],
    }).compile();

    service = module.get<MailTemplateHelpersService>(MailTemplateHelpersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
