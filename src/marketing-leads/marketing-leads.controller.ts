import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { MarketingLeadsService } from './marketing-leads.service';
import { CreateMarketingLeadDto } from './dto/create-marketing-lead.dto';
import { UpdateMarketingLeadDto } from './dto/update-marketing-lead.dto';

@Controller('marketing-leads')
export class MarketingLeadsController {
  constructor(private readonly marketingLeadsService: MarketingLeadsService) {}

  @Post()
  create(@Body() createMarketingLeadDto: CreateMarketingLeadDto) {
    return this.marketingLeadsService.create(createMarketingLeadDto);
  }

  @Get()
  findAll() {
    return this.marketingLeadsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.marketingLeadsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateMarketingLeadDto: UpdateMarketingLeadDto) {
    return this.marketingLeadsService.update(+id, updateMarketingLeadDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.marketingLeadsService.remove(+id);
  }
}
