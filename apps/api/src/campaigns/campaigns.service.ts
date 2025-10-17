import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { emailService } from '@razplot/shared/email-client'; // Nuestro servicio de SendGrid
import { CreateCampaignDto } from './dto/create-campaign.dto';

@Injectable()
export class CampaignsService {
  private supabase = supabaseService.client;

  // ... (Métodos CRUD para gestionar campañas: create, findAll, findOne, etc.) ...

  /**
   * @summary Ejecuta el envío de una campaña programada.
   * @description Este método será llamado por un job programado (cron job).
   * @param {string} campaignId - El ID de la campaña a enviar.
   */
  async executeCampaign(campaignId: string): Promise<void> {
    // 1. Obtener los detalles de la campaña
    const { data: campaign, error: campaignError } = await this.supabase
      .from('marketing_campaigns')
      .select('*')
      .eq('id', campaignId)
      .single();
    if (campaignError || !campaign) throw new Error('Campaña no encontrada.');

    // 2. Construir la consulta de segmentación de leads
    let query = this.supabase
      .from('marketing_leads')
      .select('id, primary_email, unsubscribe_token')
      .eq('is_subscribed', true); // Solo a leads suscritos

    if (campaign.target_industry_codes?.length > 0) {
      query = query.in('industry_code', campaign.target_industry_codes);
    }

    // 3. Regla Anti-Saturación: Excluir leads contactados en los últimos 7 días.
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
    query = query.or(`last_contacted_at.is.null,last_contacted_at.lte.${sevenDaysAgo}`);

    const { data: leads, error: leadsError } = await query;
    if (leadsError) throw new InternalServerErrorException(leadsError.message);
    if (!leads || leads.length === 0) {
      console.log(`Campaña ${campaignId} no encontró leads para enviar.`);
      return;
    }

    // 4. Procesar y enviar los correos
    for (const lead of leads) {
      // Generar el enlace de tracking único
      const trackingLink = `https://asociated-website.razplot.com/campaigns/${campaign.id}/track?lead_id=${lead.id}`;
      const unsubscribeLink = `${process.env.API_URL}/marketing-leads/unsubscribe/${lead.unsubscribe_token}`;

      // Personalizar el cuerpo del email con los enlaces
      const personalizedBody = campaign.email_body_html
        .replace(/{{tracking_link}}/g, trackingLink)
        .replace(/{{unsubscribe_link}}/g, unsubscribeLink);

      // Enviar el email
      await emailService.sendEmail({
        to: lead.primary_email,
        from: `Tu Asociado <no-reply@${campaign.tenant_id.substring(0,8)}.razplot.com>`,
        subject: campaign.subject,
        html: personalizedBody,
      });

      // 5. Registrar el evento de envío y actualizar el lead
      await this.supabase.from('campaign_events').insert({
        campaign_id: campaign.id,
        lead_id: lead.id,
        tenant_id: campaign.tenant_id,
        status: 'sent',
      });
      await this.supabase
        .from('marketing_leads')
        .update({ last_contacted_at: new Date().toISOString() })
        .eq('id', lead.id);
    }
  }
}
