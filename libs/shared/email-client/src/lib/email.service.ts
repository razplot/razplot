// libs/shared/email-client/src/lib/email.service.ts

import * as sgMail from '@sendgrid/mail';

// Definimos una interfaz para los datos de un correo,
// esto nos independiza de la implementación de SendGrid.
export interface EmailOptions {
  to: string;
  from: string; // Ej: 'Razplot <no-reply@razplot.com>'
  subject: string;
  html: string; // El contenido HTML del correo
  // Opcionalmente, podrías añadir un templateId si usas plantillas de SendGrid
  // templateId?: string;
  // dynamicTemplateData?: { [key: string]: any };
}

class EmailService {
  constructor() {
    const apiKey = process.env.SENDGRID_API_KEY;

    if (!apiKey) {
      console.warn('SENDGRID_API_KEY no está definida. El servicio de email estará deshabilitado.');
      return;
    }
    sgMail.setApiKey(apiKey);
  }

  /**
   * Envía un correo electrónico usando el proveedor configurado.
   * @param options - Los detalles del correo a enviar.
   */
  public async sendEmail(options: EmailOptions): Promise<void> {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) {
      console.error('Intento de enviar email sin API Key. Abortando.');
      // En producción, podrías lanzar un error o manejarlo de otra forma.
      return;
    }

    try {
      await sgMail.send(options);
      console.log(`Email enviado exitosamente a ${options.to}`);
    } catch (error) {
      console.error('Error al enviar el correo con SendGrid:', error);
      // Aquí puedes añadir lógica de reintentos o notificaciones de fallo.
      throw new Error('No se pudo enviar el correo.');
    }
  }
}

// Exportamos una única instancia (Singleton)
export const emailService = new EmailService();
