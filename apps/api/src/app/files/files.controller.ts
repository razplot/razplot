// apps/api/src/app/files/files.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
// Importamos nuestro servicio de S3
import { s3Service } from '@razplot/shared/storage-client';
import { randomUUID } from 'crypto';

@Controller('files')
export class FilesController {
  @Post('upload-url')
  async getUploadUrl(@Body() body: { fileName: string; contentType: string }) {
    // Generamos un nombre de archivo único para evitar colisiones
    const uniqueKey = `uploads/${randomUUID()}-${body.fileName}`;
    const url = await s3Service.getPresignedUploadUrl(uniqueKey, body.contentType);
    return { url, key: uniqueKey };
  }
}
