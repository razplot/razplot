import { Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { supabaseService } from '@razplot/shared/supabase-client';
import { Post } from '@razplot/shared/types';

@Injectable()
export class PostsService {
  private supabase = supabaseService.client;

  private async _getUserTenantId(userId: string): Promise<string> {
    const { data: profile, error } = await this.supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', userId)
      .single();

    if (error || !profile || !profile.tenant_id) {
      throw new UnauthorizedException('No se pudo determinar el tenant del usuario.');
    }
    return profile.tenant_id;
  }

  async create(createPostDto: CreatePostDto, userId: string): Promise<Post> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('posts')
      .insert([{ ...createPostDto, tenant_id: tenantId, author_id: userId }])
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al crear el post: ${error.message}`);
    }
    return data;
  }

  async findAll(userId: string): Promise<Post[]> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('posts')
      .select('*')
      .eq('tenant_id', tenantId);

    if (error) {
      throw new InternalServerErrorException(`Error al buscar posts: ${error.message}`);
    }
    return data;
  }

  // Método público para encontrar solo posts publicados (para el blog público)
  async findAllPublished(): Promise<Post[]> {
    const { data, error } = await this.supabase
      .from('posts')
      .select('*')
      .eq('status', 'published');

    if (error) {
      throw new InternalServerErrorException(`Error al buscar posts publicados: ${error.message}`);
    }
    return data;
  }


  async findOne(id: string, userId: string): Promise<Post> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new InternalServerErrorException(error.message);
    }
    return data; // Devuelve post o null
  }

  async update(id: string, updatePostDto: UpdatePostDto, userId: string): Promise<Post> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('posts')
      .update(updatePostDto)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al actualizar el post: ${error.message}`);
    }
    if (!data) {
      throw new NotFoundException(`Post con ID "${id}" no encontrado en tu tenant.`);
    }
    return data;
  }

  async remove(id: string, userId: string): Promise<{ message: string }> {
    const tenantId = await this._getUserTenantId(userId);

    const { error, count } = await this.supabase
      .from('posts')
      .delete({ count: 'exact' })
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) {
      throw new InternalServerErrorException(`Error al eliminar el post: ${error.message}`);
    }
    if (count === 0) {
      throw new NotFoundException(`Post con ID "${id}" no encontrado en tu tenant.`);
    }
    return { message: `Post con ID "${id}" eliminado exitosamente.` };
  }
}
