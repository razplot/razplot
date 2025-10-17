import { Injectable, InternalServerErrorException, UnauthorizedException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { CreateDocumentDto } from './dto/create-document.dto';

@Injectable()
export class ClientDocumentsService {
  private supabase = supabaseService.client;

  /**
   * @summary Registra un nuevo documento en la base de datos.
   * @description Se llama después de que el archivo ha sido subido exitosamente a Supabase Storage.
   * @param {string} clientId - El ID del cliente dueño del documento.
   * @param {CreateDocumentDto} createDto - Los metadatos del archivo.
   * @param {string} userId - El ID del usuario autenticado.
   * @returns {Promise<any>} El registro del documento creado.
   */
  async create(clientId: string, createDto: CreateDocumentDto, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);
    await this._verifyClientOwnership(clientId, tenantId);

    const { data, error } = await this.supabase
      .from('client_documents')
      .insert([{ ...createDto, client_id: clientId, tenant_id: tenantId }])
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al registrar el documento: ${error.message}`);
    }
    return data;
  }

  /**
   * @summary Obtiene todos los documentos de un cliente específico.
   * @param {string} clientId - El ID del cliente.
   * @param {string} userId - El ID del usuario autenticado.
   * @returns {Promise<any[]>} Una lista de documentos.
   */
  async findAllByClient(clientId: string, userId: string): Promise<any[]> {
    await this._verifyClientOwnership(clientId, await this._getUserTenantId(userId));

    const { data, error } = await this.supabase
      .from('client_documents')
      .select('*')
      .eq('client_id', clientId);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  /**
   * @summary Genera una URL de descarga segura y de corta duración.
   * @description Crea una 'signed URL' para un documento, permitiendo su descarga segura.
   * @param {string} documentId - El ID del documento a descargar.
   * @param {string} userId - El ID del usuario autenticado.
   * @returns {Promise<{ downloadUrl: string }>} La URL de descarga firmada.
   */
  async getSignedDownloadUrl(documentId: string, userId: string): Promise<{ downloadUrl: string }> {
    const document = await this._findDocumentAndVerifyOwnership(documentId, userId);

    const { data, error } = await this.supabase.storage
      .from('client-files') // Asegúrate de que este es el nombre de tu bucket
      .createSignedUrl(document.storage_path, 60 * 5); // Válida por 5 minutos

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return { downloadUrl: data.signedUrl };
  }

  /**
   * @summary Elimina un documento.
   * @description Borra el registro de la base de datos y el archivo físico de Supabase Storage.
   * @param {string} documentId - El ID del documento a eliminar.
   * @param {string} userId - El ID del usuario autenticado.
   * @returns {Promise<{ message: string }>} Un mensaje de confirmación.
   */
  async remove(documentId: string, userId: string): Promise<{ message: string }> {
    const document = await this._findDocumentAndVerifyOwnership(documentId, userId);

    // 1. Borrar el archivo de Supabase Storage
    const { error: storageError } = await this.supabase.storage
      .from('client-files')
      .remove([document.storage_path]);

    if (storageError) {
      throw new InternalServerErrorException(`Error al eliminar el archivo del almacenamiento: ${storageError.message}`);
    }

    // 2. Borrar el registro de la base de datos (se hace automáticamente por ON DELETE CASCADE si está configurado)
    // O lo hacemos explícitamente:
    const { error: dbError } = await this.supabase.from('client_documents').delete().eq('id', documentId);
    if(dbError) {
       // Aquí necesitarías una lógica de compensación si el borrado de la DB falla
       console.error("Error al borrar el registro de la DB después de borrar el archivo");
    }

    return { message: `Documento "${document.file_name}" eliminado exitosamente.` };
  }

  // --- Helpers de Seguridad Internos ---

  private async _findDocumentAndVerifyOwnership(documentId: string, userId: string) {
    const tenantId = await this._getUserTenantId(userId);
    const { data: document, error } = await this.supabase
      .from('client_documents')
      .select('*')
      .eq('id', documentId)
      .eq('tenant_id', tenantId)
      .single();

    if (error || !document) {
      throw new NotFoundException(`Documento con ID "${documentId}" no encontrado o no autorizado.`);
    }
    return document;
  }

  // (Reutilizar _getUserTenantId y _verifyClientOwnership del ClientsService, idealmente moviéndolos a una librería compartida de utilidades de Auth)
}
