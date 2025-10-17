import { IsInt, IsNotEmpty, IsPositive, IsIn, IsString } from 'class-validator';
import { payout_method } from './payout.entity'; // Asumiendo que defines la entidad

/**
 * @class CreatePayoutDto
 * @description DTO para solicitar un nuevo retiro de fondos.
 */
export class CreatePayoutDto {
  /**
   * El monto a retirar, en la unidad monetaria más pequeña (centavos).
   * @example 10000 // para R$ 100,00
   */
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  amount: number;

  /**
   * El método de retiro a utilizar (solo para Brasil).
   */
  @IsIn(['pix', 'ted', 'doc'])
  @IsNotEmpty()
  method: payout_method;
}
