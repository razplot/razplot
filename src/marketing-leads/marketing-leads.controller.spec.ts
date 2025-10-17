import { Test, TestingModule } from '@nestjs/testing';
import { MarketingLeadsController } from './marketing-leads.controller';
import { MarketingLeadsService } from './marketing-leads.service';

describe('MarketingLeadsController', () => {
  let controller: MarketingLeadsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MarketingLeadsController],
      providers: [MarketingLeadsService],
    }).compile();

    controller = module.get<MarketingLeadsController>(MarketingLeadsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
