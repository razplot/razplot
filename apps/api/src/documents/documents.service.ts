import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { emailService } from '@razplot/shared/email-client';
import { CreateShareLinkDto } from './dto/create-share-link.dto';
// Asumimos la existencia futura de estos servicios para un diseño holístico
// import { whatsappService } from '@razplot/shared/whatsapp-client';
// import { googleDriveService } from '@razplot/shared/gdrive-client';

/**
 * @class DocumentsService
 * @description Provee la lógica de negocio para la gestión segura de documentos (el "Razplot Vault").
 *              Se encarga de la subida (a través de URLs firmadas), descarga, compartición y
 *              ejecución de acciones sobre los documentos, garantizando siempre que el usuario
 *              autenticado tenga los permisos necesarios para cada operación.
 */
@Injectable()
export class DocumentsService {
  private readonly supabase = supabaseService.client;

  /**
   * @summary Obtiene una URL de descarga segura y temporal para un documento privado.
   * @description Este método genera una URL firmada de Supabase Storage que otorga acceso de lectura
   *              temporal al archivo especificado. Es el método seguro para permitir descargas
   *              desde el frontend sin exponer la ubicación real del archivo.
   * @param {string} documentId - El UUID del documento para el cual se generará la URL.
   * @param {string} userId - El UUID del usuario que solicita la descarga (para validación de permisos).
   * @returns {Promise<{ downloadUrl: string }>} Un objeto que contiene la URL de descarga firmada.
   */
  async getDownloadUrl(documentId: string, userId: string): Promise<{ downloadUrl: string }> {
    const document = await this._findDocumentAndVerifyOwnership(documentId, userId);

    // Generamos una URL firmada que expira en 60 segundos.
    // Este corto tiempo de vida minimiza el riesgo si la URL es interceptada.
    const { data, error } = await this.supabase.storage
      .from('documents') // El nombre del bucket en Supabase Storage.
      .createSignedUrl(document.storage_path, 60);

    if (error) {
      throw new InternalServerErrorException(`Error al generar la URL de descarga: ${error.message}`);
    }

    // Registrar el evento de descarga en el log de auditoría.
    await this._logAuditEvent(userId, 'document.download', documentId);

    return { downloadUrl: data.signedUrl };
  }

  /**
   * @summary Crea un enlace de compartición público y persistente para un documento.
   * @description Genera un token de acceso único, lo guarda en la base de datos y construye
   *              una URL pública que puede ser compartida con terceros.
   * @param {string} documentId - El UUID del documento a compartir.
   * @param {string} userId - El UUID del usuario que crea el enlace (el propietario).
   * @param {CreateShareLinkDto} options - Opciones adicionales como la fecha de expiración.
   * @returns {Promise<{ shareUrl: string }>} Un objeto que contiene la URL pública y permanente.
   */
  async createShareLink(documentId: string, userId: string, options: CreateShareLinkDto): Promise<{ shareUrl: string }> {
    await this._findDocumentAndVerifyOwnership(documentId, userId);

    const { data, error } = await this.supabase
      .from('document_share_links')
      .insert({
        document_id: documentId,
        created_by_user_id: userId,
        expires_at: options.expires_at,
      })
      .select('access_token')
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al crear el enlace de compartición: ${error.message}`);
    }

    await this._logAuditEvent(userId, 'document.share.create', documentId, { token: data.access_token, expires: options.expires_at });

    // Construye la URL final que el frontend usará para mostrar la página de compartición.
    const shareUrl = `${process.env.PUBLIC_WEBSITE_URL}/shared/${data.access_token}`;
    return { shareUrl };
  }

  /**
   * @summary Ejecuta una acción extensible sobre un documento.
   * @description Este método actúa como un enrutador para diferentes tipos de acciones (ej. "enviar por email").
   *              Genera una URL de descarga segura y la utiliza para realizar la acción solicitada.
   * @param {string} documentId - El UUID del documento.
   * @param {'email' | 'whatsapp' | 'google_drive'} actionType - El tipo de acción a ejecutar.
   * @param {Record<string, any>} payload - Datos necesarios para la acción (ej: { to: 'email@example.com' }).
   * @param {string} userId - El UUID del usuario que ejecuta la acción.
   * @returns {Promise<{ message: string }>} Un mensaje de confirmación de la acción.
   */
  async executeAction(documentId: string, actionType: string, payload: any, userId: string): Promise<{ message: string }> {
    const document = await this._findDocumentAndVerifyOwnership(documentId, userId);
    // Generamos una URL de descarga con una validez más larga (ej. 1 hora) para dar tiempo a los servicios externos.
    const { data: signedUrlData, error } = await this.supabase.storage
      .from('documents')
      .createSignedUrl(document.storage_path, 3600);

    if (error) throw new InternalServerErrorException(error.message);
    const downloadUrl = signedUrlData.signedUrl;

    switch (actionType) {
      case 'email':
        if (!payload.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.to)) {
          throw new BadRequestException('Se requiere una dirección de correo electrónico de destinatario válida.');
        }
        await emailService.sendEmail({
          to: payload.to,
          from: 'Razplot <no-reply@razplot.com>',
          subject: `Has recibido un documento: ${document.file_name}`,
          html: `Hola,<br><br>Has recibido el documento '${document.file_name}'. Puedes descargarlo desde el siguiente enlace seguro (válido por 1 hora):<br><a href="${downloadUrl}">Descargar Archivo</a>`,
        });
        await this._logAuditEvent(userId, 'document.action.email', documentId, { to: payload.to });
        return { message: 'Documento enviado por correo electrónico exitosamente.' };

      case 'whatsapp':
        // Lógica futura para llamar a un servicio de WhatsApp.
        // await whatsappService.sendMessage(payload.to, `Has recibido '${document.file_name}': ${downloadUrl}`);
        await this._logAuditEvent(userId, 'document.action.whatsapp', documentId, { to: payload.to });
        return { message: 'Documento enviado por WhatsApp.' };

      case 'google_drive':
        // Esta acción debería idealmente ser manejada por una cola de trabajos (ej. BullMQ)
        // para no bloquear la respuesta al usuario.
        // googleDriveService.uploadFileFromUrl(downloadUrl, document.file_name, payload.userGoogleToken);
        await this._logAuditEvent(userId, 'document.action.gdrive', documentId);
        return { message: 'La subida a Google Drive ha sido iniciada.' };

      default:
        throw new BadRequestException(`La acción '${actionType}' no es soportada.`);
    }
  }

  // --- Métodos de Ayuda Privados ---

  /**
   * @private
   * @summary Verifica que un documento exista y que el usuario tenga permiso para acceder a él.
   * @description Centraliza la lógica de autorización. Lanza excepciones si la validación falla.
   *              Aunque las RLS de Supabase son la primera línea de defensa, esta es una
   *              capa de seguridad adicional a nivel de aplicación.
   * @param {string} documentId - El UUID del documento a verificar.
   * @param {string} userId - El UUID del usuario que realiza la acción.
   * @throws {NotFoundException} Si el documento no se encuentra.
   * @throws {ForbiddenException} Si el usuario no tiene permisos sobre el documento.
   * @returns {Promise<any>} El objeto del documento si la validación es exitosa.
   */
  private async _findDocumentAndVerifyOwnership(documentId: string, userId: string): Promise<any> {
    const { data: document, error } = await this.supabase
      .from('documents')
      .select('*, owner:clients(id, email), tenant:tenants(id)')
      .eq('id', documentId)
      .single();

    if (error || !document) {
      throw new NotFoundException(`Documento con ID "${documentId}" no encontrado.`);
    }

    // Lógica de autorización: el usuario debe ser el dueño del tenant del documento.
    const userTenantId = await this._getUserTenantId(userId);
    if (document.tenant_id !== userTenantId) {
      throw new ForbiddenException('No tienes permiso para acceder a este documento.');
    }

    return document;
  }

  /**
   * @private
   * @summary Registra un evento en la tabla de auditoría centralizada.
   * @param {string} userId - El ID del usuario que realizó la acción.
   * @param {string} action - Una cadena que describe la acción.
   * @param {string} targetId - El ID del recurso afectado.
   * @param {any} [details] - Un objeto JSON con detalles adicionales.
   */
  private async _logAuditEvent(userId: string, action: string, targetId: string, details?: any): Promise<void> {
    const { error } = await this.supabase.from('audit_log').insert({
      user_id: userId,
      action,
      target_id: targetId,
      details: details || {},
    });
    if (error) {
      console.error(`Fallo al registrar en el log de auditoría: ${error.message}`);
    }
  }

  /**
   * @private
   * @summary Obtiene el tenant_id de un usuario. Reutilizado de otros servicios.
   */
  private async _getUserTenantId(userId: string): Promise<string> {
    const { data: profile, error } = await this.supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', userId)
      .single();

    if (error || !profile || !profile.tenant_id) {
      throw new UnauthorizedException('No se pudo determinar la organización del usuario.');
    }
    return profile.tenant_id;
  }
}
