// libs/shared/supabase-client/src/lib/supabase.service.ts
import { createClient, SupabaseClient } from '@supabase/supabase-js';

class SupabaseService {
  public readonly client: SupabaseClient;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    // IMPORTANTE: Esta es la clave de servicio (secreta). SOLO debe usarse en el backend (NestJS).
    const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      throw new Error('Las variables de entorno de Supabase no están definidas.');
    }

    // Creamos el cliente de admin que puede saltarse las políticas de RLS
    this.client = createClient(supabaseUrl, supabaseServiceRoleKey);
  }

  /**
   * Genera una URL firmada para que el cliente suba un archivo de forma segura.
   * @param bucketName - El nombre del bucket en Supabase Storage.
   * @param filePath - La ruta donde se guardará el archivo en el bucket.
   * @returns La URL firmada para la subida.
   */
  public async getSignedUploadUrl(bucketName: string, filePath: string) {
    const { data, error } = await this.client.storage
      .from(bucketName)
      .createSignedUploadUrl(filePath);

    if (error) {
      throw new Error(`Error al crear la URL firmada: ${error.message}`);
    }
    return data;
  }

  /**
   * Descarga un archivo del storage. Necesario para las Edge Functions.
   * @param bucketName - El nombre del bucket.
   * @param filePath - La ruta del archivo.
   * @returns El contenido del archivo como un Blob.
   */
  public async downloadFile(bucketName: string, filePath: string) {
    const { data, error } = await this.client.storage
      .from(bucketName)
      .download(filePath);

    if (error) {
      throw new Error(`Error al descargar el archivo: ${error.message}`);
    }
    return data;
  }
}

export const supabaseService = new SupabaseService();
