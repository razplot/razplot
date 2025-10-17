import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';

/**
 * @interface VisitLogData
 * @description Define la estructura de datos necesaria para registrar una visita a una landing page.
 */
export interface VisitLogData {
  campaignId: string;
  leadId: string;
  visitorIp: string;
  userAgent?: string;
}

/**
 * @class TrackingService
 * @description Servicio dedicado a registrar eventos de tracking, como visitas a landing pages.
 *              Está optimizado para inserciones rápidas y desacopladas.
 */
@Injectable()
export class TrackingService {
  private readonly supabase = supabaseService.client;

  /**
   * @summary Registra una visita a una landing page de campaña.
   * @description Inserta un nuevo registro en la tabla 'landing_page_visits'. Esta operación
   *              se ejecuta de forma asíncrona ("fire-and-forget") para no retrasar la
   *              experiencia del usuario. La validación de que campaignId y leadId existen
   *              se delega a las foreign key constraints de la base de datos.
   * @param {VisitLogData} visitData - Los datos de la visita a registrar.
   */
  async logVisit(visitData: VisitLogData): Promise<void> {
    // Obtener el tenant_id a partir de la campaña para mantener la consistencia de los datos.
    const { data: campaign, error: campaignError } = await this.supabase
      .from('marketing_campaigns')
      .select('tenant_id')
      .eq('id', visitData.campaignId)
      .single();

    if (campaignError || !campaign) {
      // Si la campaña no existe, simplemente registramos el error y no hacemos nada más.
      // No queremos lanzar una excepción que pueda romper el flujo de redirección del usuario.
      console.error(`Intento de registrar visita para campaña no existente: ${visitData.campaignId}`);
      return;
    }

    const { error } = await this.supabase.from('landing_page_visits').insert({
      campaign_id: visitData.campaignId,
      lead_id: visitData.leadId,
      tenant_id: campaign.tenant_id,
      visitor_ip: visitData.visitorIp,
      user_agent: visitData.userAgent,
    });

    if (error) {
      // En un entorno de producción, registraríamos este error en un servicio de monitoreo (Sentry, etc.)
      // en lugar de solo en la consola.
      console.error(`Fallo al registrar la visita a la landing page: ${error.message}`);
    }
  }
}
