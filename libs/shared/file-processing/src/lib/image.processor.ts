// libs/shared/file-processing/src/lib/image.processor.ts
import * as sharp from 'sharp';

class ImageProcessor {
  /**
   * Optimiza y redimensiona una imagen.
   * @param inputBuffer - El buffer de la imagen original.
   * @returns Un buffer con la imagen procesada en formato WebP.
   */
  public async processImage(inputBuffer: Buffer): Promise<Buffer> {
    return sharp(inputBuffer)
      .resize(1024, 1024, { fit: 'inside', withoutEnlargement: true }) // Redimensiona si es más grande
      .webp({ quality: 80 }) // Convierte a WebP con 80% de calidad
      .toBuffer();
  }
}

export const imageProcessor = new ImageProcessor();
