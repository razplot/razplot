import { IsEnum, IsNotEmpty, IsOptional, IsString, IsObject } from 'class-validator';

/**
 * @enum OrderStatus
 * @description Define los estados válidos del ciclo de vida de un pedido.
 *              Debe mantenerse sincronizado con el tipo ENUM 'order_status' en la base de datos.
 */
export enum OrderStatus {
  PROCESSING = 'processing',
  PRODUCTION_FINISHED = 'production_finished',
  SHIPPED = 'shipped',
  COMPLETED = 'completed',
  CANCELED = 'canceled',
}

/**
 * @class UpdateOrderStatusDto
 * @description Data Transfer Object para que un asociado (tenant) actualice el estado de un pedido.
 *              Valida que los datos de entrada para un cambio de estado sean correctos.
 */
export class UpdateOrderStatusDto {
  /**
   * El nuevo estado al que se transicionará el pedido.
   * @type {OrderStatus}
   * @example "shipped"
   */
  @IsEnum(OrderStatus, { message: 'El estado proporcionado no es válido.' })
  @IsNotEmpty({ message: 'El estado no puede estar vacío.' })
  status: OrderStatus;

  /**
   * Una descripción legible por humanos para el historial del pedido, explicando el cambio de estado.
   * @type {string}
   * @example "Tu pedido ha sido enviado a través de Correios."
   */
  @IsString()
  @IsNotEmpty({ message: 'La descripción es requerida para cada cambio de estado.' })
  description: string;

  /**
   * Un objeto para metadatos adicionales relacionados con el cambio de estado.
   * Es flexible para acomodar diferentes tipos de información.
   * @type {Record<string, any>}
   * @example { "carrier": "Correios", "tracking_number": "PM123456789BR" }
   */
  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
