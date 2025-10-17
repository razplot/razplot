import { Module } from '@nestjs/common';
import { MarketingLeadsService } from './marketing-leads.service';
import { MarketingLeadsController } from './marketing-leads.controller';

@Module({
  controllers: [MarketingLeadsController],
  providers: [MarketingLeadsService],
})
export class MarketingLeadsModule {}
