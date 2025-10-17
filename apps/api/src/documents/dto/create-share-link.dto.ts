import { IsOptional, IsDateString } from 'class-validator';

/**
 * @class CreateShareLinkDto
 * @description Data Transfer Object para definir las opciones al crear un enlace de compartición para un documento.
 *              Valida los datos opcionales que un usuario puede enviar para configurar el enlace.
 */
export class CreateShareLinkDto {
  /**
   * La fecha y hora en formato ISO 8601 en la que el enlace de compartición expirará.
   * Este campo es opcional. Si no se provee, el enlace creado no tendrá fecha de expiración.
   * La validación `@IsDateString()` asegura que el valor, si se envía, sea una cadena de fecha válida.
   * @type {string}
   * @example "2025-12-31T23:59:59.000Z"
   */
  @IsDateString({}, { message: 'La fecha de expiración debe ser una fecha válida en formato ISO 8601.' })
  @IsOptional()
  expires_at?: string;
}
