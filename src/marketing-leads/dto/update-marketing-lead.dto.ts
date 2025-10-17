import { PartialType } from '@nestjs/mapped-types';
import { CreateMarketingLeadDto } from './create-marketing-lead.dto';

export class UpdateMarketingLeadDto extends PartialType(CreateMarketingLeadDto) {}
