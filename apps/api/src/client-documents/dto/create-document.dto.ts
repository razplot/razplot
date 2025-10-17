import { IsString, IsNotEmpty, IsInt, IsPositive } from 'class-validator';

/**
 * @class CreateDocumentDto
 * @description DTO para registrar un nuevo documento en la bóveda después de que ha sido subido a Supabase Storage.
 */
export class CreateDocumentDto {
  /**
   * El nombre original del archivo.
   * @example "plano_arquitectonico_v3.pdf"
   */
  @IsString()
  @IsNotEmpty()
  file_name: string;

  /**
   * La ruta/key única del archivo en Supabase Storage.
   * @example "uploads/b8f6-4a5e-b1f4/plano_arquitectonico_v3.pdf"
   */
  @IsString()
  @IsNotEmpty()
  storage_path: string;

  /**
   * El tipo MIME del archivo.
   * @example "application/pdf"
   */
  @IsString()
  @IsNotEmpty()
  file_type: string;

  /**
   * El tamaño del archivo en bytes.
   */
  @IsInt()
  @IsPositive()
  @IsNotEmpty()
  file_size: number;
}
