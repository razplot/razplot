import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateMarketingLeadDto } from './create-marketing-lead.dto';

/**
 * @class IngestLeadsDto
 * @description DTO para la ingesta masiva de leads. Contiene un array de leads.
 */
export class IngestLeadsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMarketingLeadDto)
  leads: CreateMarketingLeadDto[];
}
