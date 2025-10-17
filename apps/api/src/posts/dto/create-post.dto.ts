import { IsString, IsNotEmpty, IsOptional, IsIn, IsJSON, IsUrl } from 'class-validator';
import { Post } from '@razplot/shared/types'; // Importamos la interfaz compartida

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  // Podríamos añadir una validación de formato 'slug' más compleja si fuera necesario
  slug: string;

  @IsJSON()
  @IsNotEmpty()
  content: any; // Asumimos que el editor de texto enriquecido envía un JSON

  @IsString()
  @IsNotEmpty()
  excerpt: string;

  @IsUrl()
  @IsOptional()
  cover_image_url?: string;

  @IsIn(['draft', 'published'])
  @IsNotEmpty()
  status: 'draft' | 'published';
}
