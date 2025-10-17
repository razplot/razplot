/**
 * @interface WhatsappMessage
 * @description Estructura de un mensaje a enviar.
 */
export interface WhatsappMessage {
  to: string;
  templateId: string;
  variables: Record<string, string>; // Ej: { "1": "Juan", "2": "pedido #123" }
}

/**
 * @interface WhatsappProvider
 * @description Define el contrato que cualquier proveedor de WhatsApp (Twilio, Meta, etc.) debe cumplir.
 *              Nuestra aplicación solo interactuará con esta interfaz.
 */
export interface WhatsappProvider {
  /**
   * @summary Envía un mensaje usando una plantilla predefinida.
   * @param {WhatsappMessage} message - El objeto del mensaje a enviar.
   * @returns {Promise<{ providerMessageId: string }>} El ID del mensaje devuelto por el proveedor.
   */
  sendTemplateMessage(message: WhatsappMessage): Promise<{ providerMessageId: string }>;
}
