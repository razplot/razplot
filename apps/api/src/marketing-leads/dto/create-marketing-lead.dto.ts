import { IsString, IsNotEmpty, IsOptional, IsEmail, IsObject, Matches } from 'class-validator';

/**
 * @class CreateMarketingLeadDto
 * @description Define la estructura de datos para un único lead potencial de marketing.
 *              Se utiliza para validar los datos que ingresan al sistema.
 */
export class CreateMarketingLeadDto {
  /**
   * El número de CNPJ de la empresa, sin puntuación.
   * @example "12345678000190"
   */
  @Matches(/^\d{14}$/, { message: 'CNPJ must be 14 digits' })
  @IsString()
  @IsNotEmpty()
  cnpj: string;

  /**
   * El nombre legal o de fantasía de la empresa.
   */
  @IsString()
  @IsNotEmpty()
  company_name: string;

  /**
   * El código de industria de la empresa (CNAE en Brasil).
   */
  @IsString()
  @IsOptional()
  industry_code?: string;

  /**
   * El correo electrónico de contacto principal del lead.
   */
  @IsEmail()
  @IsOptional()
  primary_email?: string;

  /**
   * El número de teléfono de contacto del lead.
   */
  @IsString()
  @IsOptional()
  phone?: string;

  /**
   * Un objeto JSON con los detalles de la dirección.
   */
  @IsObject()
  @IsOptional()
  address_details?: Record<string, any>;
}
