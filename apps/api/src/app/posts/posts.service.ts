// apps/api/src/app/posts/posts.service.ts

import { Injectable } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

// ¡LA MAGIA DEL MONOREPO! Importamos nuestro cliente de Supabase
// desde la librería compartida que creamos previamente.
import { supabaseService } from '@razplot/shared/supabase-client';

// También importamos el tipo 'Post' para asegurar consistencia.
import { Post } from '@razplot/shared/types';

@Injectable()
export class PostsService {

  // El cliente de Supabase se importa directamente desde la librería.
  private supabase = supabaseService.client;

  create(createPostDto: CreatePostDto) {
    return 'This action adds a new post';
  }

  // --- ¡VAMOS A IMPLEMENTAR ESTE MÉTODO! ---
  async findAll(): Promise<Post[]> {
    // Usamos el cliente de Supabase para hacer una consulta a la tabla 'posts'.
    const { data, error } = await this.supabase
      .from('posts') // El nombre de tu tabla en Supabase
      .select('*');   // Seleccionamos todas las columnas

    if (error) {
      // Si hay un error, lo lanzamos para que NestJS lo maneje.
      throw new Error(error.message);
    }

    // Si todo va bien, devolvemos los datos.
    return data;
  }

  findOne(id: number) {
    return `This action returns a #${id} post`;
  }

  update(id: number, updatePostDto: UpdatePostDto) {
    return `This action updates a #${id} post`;
  }

  remove(id: number) {
    return `This action removes a #${id} post`;
  }
}
