import { IsString, IsNotEmpty, IsArray, IsOptional, IsInt } from 'class-validator';

/**
 * @class CreateThreadDto
 * @description DTO para la creación de un nuevo hilo de discusión en el foro.
 */
export class CreateThreadDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  content: string;

  @IsInt()
  @IsNotEmpty()
  category_id: number;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
