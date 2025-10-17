import { Inject, Injectable } from '@nestjs/common';
import { WHATSAPP_PROVIDER } from './whatsapp.module';
import { WhatsappProvider, WhatsappMessage } from '@razplot/shared/whatsapp-provider';
import { supabaseService } from '@razplot/shared/supabase-client';

@Injectable()
export class WhatsappGatewayService {
  private supabase = supabaseService.client;

  constructor(
    @Inject(WHATSAPP_PROVIDER) private readonly whatsappProvider: WhatsappProvider,
  ) {}

  /**
   * @summary Envía una notificación transaccional de WhatsApp.
   * @description El método principal para que otros servicios (ej. OrdersService) envíen notificaciones.
   *              Se encarga de registrar el mensaje y luego enviarlo a través del proveedor.
   * @param {WhatsappMessage} message - Los detalles del mensaje a enviar.
   * @param {string} tenantId - El ID del tenant bajo el cual se realiza el envío.
   */
  async sendTransactionalNotification(message: WhatsappMessage, tenantId: string): Promise<void> {
    try {
      // 1. Registrar el intento de envío en el log.
      const { data: logEntry } = await this.supabase.from('whatsapp_log').insert({
        tenant_id: tenantId,
        recipient_number: message.to,
        direction: 'outgoing',
        template_used: message.templateId,
        status: 'queued',
        content: JSON.stringify(message.variables),
      }).select('id').single();

      // 2. Enviar a través del proveedor abstraído.
      const { providerMessageId } = await this.whatsappProvider.sendTemplateMessage(message);

      // 3. Actualizar el log con el ID del proveedor y el estado 'sent'.
      await this.supabase.from('whatsapp_log').update({
        status: 'sent',
        provider_message_id: providerMessageId,
      }).eq('id', logEntry.id);

    } catch (error) {
      console.error(`Error al enviar notificación de WhatsApp: ${error.message}`);
      // Aquí se podría actualizar el log con el estado 'failed'.
    }
  }

  /**
   * @summary Procesa los webhooks entrantes de WhatsApp.
   * @description Recibe el payload del webhook, lo valida y procesa el evento
   *              (ej. un mensaje entrante de un cliente, una actualización de estado de un mensaje enviado).
   * @param {any} payload - El cuerpo del webhook enviado por el proveedor (Twilio, Meta, etc.).
   */
  async processIncomingPayload(payload: any): Promise<void> {
    // 1. Validar la firma del webhook (¡CRÍTICO para seguridad!).
    // const isValid = this.whatsappProvider.validateWebhook(payload, signature);
    // if (!isValid) throw new Error('Firma de webhook inválida.');

    // 2. Transformar el payload del proveedor a nuestro formato interno.
    // const event = this.whatsappProvider.transformPayload(payload);

    // 3. Procesar el evento.
    // if (event.type === 'incoming_message') {
    //   await this.supabase.from('whatsapp_log').insert({ ... });
    //   // Aquí se podría disparar lógica de IA para un chatbot.
    // } else if (event.type === 'status_update') {
    //   await this.supabase.from('whatsapp_log').update({ status: event.newStatus }).eq('provider_message_id', event.messageId);
    // }
    console.log("(SIMULADO) Procesando payload de webhook entrante:", payload);
  }
}
