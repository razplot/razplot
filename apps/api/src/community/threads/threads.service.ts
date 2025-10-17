import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { CreateThreadDto } from './dto/create-thread.dto';

/**
 * @class ThreadsService
 * @description Provee la lógica de negocio para gestionar los hilos del foro.
 */
@Injectable()
export class ThreadsService {
  private readonly supabase = supabaseService.client;

  /**
   * @summary Crea un nuevo hilo de discusión.
   * @param {CreateThreadDto} createThreadDto - Los datos del nuevo hilo.
   * @param {string} authorId - El ID del usuario que crea el hilo.
   * @returns {Promise<any>} El hilo recién creado.
   */
  async create(createThreadDto: CreateThreadDto, authorId: string): Promise<any> {
    const slug = this._generateSlug(createThreadDto.title); // Helper para crear un slug único

    const { data, error } = await this.supabase
      .from('forum_threads')
      .insert({ ...createThreadDto, author_id: authorId, slug })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al crear el hilo: ${error.message}`);
    }
    return data;
  }

  /**
   * @summary Obtiene todos los hilos de una categoría, paginados.
   * @returns {Promise<any[]>} Una lista de hilos.
   */
  async findAllByCategory(categoryId: number, page: number = 1, limit: number = 20): Promise<any[]> {
    const { data, error } = await this.supabase
      .from('forum_threads')
      .select(`
        *,
        author:profiles(id, full_name, headline),
        category:forum_categories(name, slug),
        post_count:forum_posts(count)
      `)
      .eq('category_id', categoryId)
      .order('last_activity_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  // ... (métodos para findOneBySlug, etc.)

  /**
   * @private
   * @summary Genera un slug único a partir de un título.
   */
  private _generateSlug(title: string): string {
    const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    // En producción, se debe verificar que el slug no exista y añadir un sufijo si es necesario.
    return `${baseSlug}-${Date.now().toString().slice(-6)}`;
  }
}
