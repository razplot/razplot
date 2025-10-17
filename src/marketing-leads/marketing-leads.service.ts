import { Injectable } from '@nestjs/common';
import { CreateMarketingLeadDto } from './dto/create-marketing-lead.dto';
import { UpdateMarketingLeadDto } from './dto/update-marketing-lead.dto';

@Injectable()
export class MarketingLeadsService {
  create(createMarketingLeadDto: CreateMarketingLeadDto) {
    return 'This action adds a new marketingLead';
  }

  findAll() {
    return `This action returns all marketingLeads`;
  }

  findOne(id: number) {
    return `This action returns a #${id} marketingLead`;
  }

  update(id: number, updateMarketingLeadDto: UpdateMarketingLeadDto) {
    return `This action updates a #${id} marketingLead`;
  }

  remove(id: number) {
    return `This action removes a #${id} marketingLead`;
  }
}
