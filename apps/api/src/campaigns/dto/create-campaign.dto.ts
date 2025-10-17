import { IsString, IsNotEmpty, IsOptional, IsArray, IsDateString } from 'class-validator';

/**
 * @class CreateCampaignDto
 * @description DTO para la creación de una nueva campaña de email marketing por parte de un asociado.
 */
export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  email_body_html: string;

  /**
   * Array de códigos de industria (CNAE) para segmentar la audiencia de la campaña.
   * @example ["4744005", "7112000"]
   */
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  target_industry_codes?: string[];

  /**
   * La fecha y hora en formato ISO 8601 para programar el envío de la campaña.
   */
  @IsDateString()
  @IsOptional()
  scheduled_at?: string;
}
