// libs/shared/storage-client/src/lib/s3.service.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

class S3Service {
  private readonly s3: S3Client;
  private readonly bucketName: string = process.env.S3_BUCKET_NAME!;

  constructor() {
    this.s3 = new S3Client({
      region: process.env.S3_REGION!,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });
  }

  /**
   * Genera una URL segura y temporal para que el cliente suba un archivo.
   * @param key - El nombre/ruta del archivo en el bucket (ej: 'user-uploads/mi-plano.pdf')
   * @param contentType - El tipo de archivo (ej: 'application/pdf')
   * @returns La URL pre-firmada.
   */
  public async getPresignedUploadUrl(key: string, contentType: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: key,
      ContentType: contentType,
    });
    // La URL expira en 5 minutos
    return getSignedUrl(this.s3, command, { expiresIn: 300 });
  }

  // Aquí podrías añadir otros métodos como getFile, deleteFile, etc.
}

export const s3Service = new S3Service();
