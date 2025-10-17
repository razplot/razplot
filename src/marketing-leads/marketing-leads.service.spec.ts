import { Test, TestingModule } from '@nestjs/testing';
import { MarketingLeadsService } from './marketing-leads.service';

describe('MarketingLeadsService', () => {
  let service: MarketingLeadsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MarketingLeadsService],
    }).compile();

    service = module.get<MarketingLeadsService>(MarketingLeadsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
