import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { IngestLeadsDto } from './dto/ingest-leads.dto';
import { UpdateMarketingLeadDto } from './dto/update-marketing-lead.dto';

@Injectable()
export class MarketingLeadsService {
  private supabase = supabaseService.client;

  /**
   * @summary Ingresa un lote de leads en la base de datos.
   * @description Recibe un array de leads y los inserta o actualiza (upsert) en la tabla 'marketing_leads'
   *              basándose en el CNPJ para evitar duplicados.
   * @param {IngestLeadsDto} ingestLeadsDto - El DTO que contiene el array de leads.
   * @returns {Promise<{ created: number, updated: number }>} Un resumen de la operación.
   */
  async ingestLeads(ingestLeadsDto: IngestLeadsDto): Promise<{ created: number, updated: number }> {
    const { leads } = ingestLeadsDto;
    if (!leads || leads.length === 0) {
      return { created: 0, updated: 0 };
    }

    const { data, error, count } = await this.supabase
      .from('marketing_leads')
      .upsert(leads, { onConflict: 'cnpj' });

    if (error) {
      throw new InternalServerErrorException(`Error durante la ingesta de leads: ${error.message}`);
    }

    // No es fácil saber cuántos fueron creados vs actualizados con upsert,
    // pero podemos devolver el total de filas afectadas.
    return { created: count, updated: 0 }; // Simplificación para el ejemplo
  }

  /**
   * @summary Desuscribe un lead usando un token único.
   * @description Encuentra un lead por su 'unsubscribe_token' y actualiza su estado 'is_subscribed' a falso.
   *              Este método es el núcleo del mecanismo de opt-out de un solo clic.
   * @param {string} token - El UUID del token de desuscripción.
   * @returns {Promise<{ message: string, email: string }>} Un mensaje de confirmación.
   */
  async unsubscribeByToken(token: string): Promise<{ message: string; email: string }> {
    const { data, error } = await this.supabase
      .from('marketing_leads')
      .update({ is_subscribed: false, status: 'unsubscribed' })
      .eq('unsubscribe_token', token)
      .select('primary_email')
      .single();

    if (error || !data) {
      throw new NotFoundException('Token de desuscripción inválido o ya utilizado.');
    }

    return {
      message: 'Desuscripción completada exitosamente.',
      email: data.primary_email,
    };
  }

  // ... (Implementación completa de los métodos CRUD estándar: findAll, findOne, update, remove)
  // Estos métodos estarían protegidos y solo serían accesibles para administradores.
}
