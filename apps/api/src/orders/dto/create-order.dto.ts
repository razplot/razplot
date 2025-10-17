import { IsString, IsNotEmpty, IsOptional, IsIn, IsUUID, IsNumber } from 'class-validator';

export class CreateOrderDto {
  @IsUUID()
  @IsNotEmpty()
  client_id: string;

  @IsIn(['pending', 'processing', 'completed', 'canceled'])
  @IsOptional()
  status?: 'pending' | 'processing' | 'completed' | 'canceled';

  @IsNumber()
  @IsOptional()
  total_price?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
