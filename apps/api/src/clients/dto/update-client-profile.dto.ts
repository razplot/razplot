import { IsObject, IsOptional, IsUUID } from 'class-validator';

/**
 * @class UpdateClientProfileDto
 * @description Data Transfer Object para actualizar el perfil de preferencias de un cliente.
 */
export class UpdateClientProfileDto {
  /**
   * Un objeto JSON para almacenar preferencias flexibles del cliente.
   * @example {"packaging": "rolled_in_tube", "use_priority_shipping": true}
   */
  @IsObject()
  @IsOptional()
  preferences?: Record<string, any>;

  /**
   * El UUID de la dirección de envío por defecto del cliente.
   * Debe corresponder a una entrada en la tabla 'client_addresses'.
   */
  @IsUUID()
  @IsOptional()
  default_shipping_address_id?: string;

  /**
   * El UUID del asociado preferido por el cliente.
   * Debe corresponder a un tenant_id.
   */
  @IsUUID()
  @IsOptional()
  preferred_associate_id?: string;
}
