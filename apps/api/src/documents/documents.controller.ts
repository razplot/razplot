import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  Res,
} from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateShareLinkDto } from './dto/create-share-link.dto';
import { Request, Response } from 'express';

/**
 * @interface AuthenticatedRequest
 * @description Extiende la interfaz Request de Express para incluir el objeto 'user'
 *              que es inyectado por nuestra estrategia de Passport JWT después de validar el token.
 */
interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

/**
 * @class DocumentsController
 * @description Controlador para gestionar todos los endpoints del "Razplot Vault".
 *              Todas las rutas están protegidas por defecto, requiriendo un JWT válido.
 */
@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  /**
   * @summary Obtiene una URL de descarga segura y temporal para un documento.
   * @description El cliente llama a este endpoint para obtener una URL que puede usar para
   *              descargar el archivo directamente desde el almacenamiento en la nube, sin
   *              exponer la ruta permanente del archivo.
   * @route GET /api/documents/:id/download-url
   * @param {string} id - El UUID del documento.
   * @param {AuthenticatedRequest} request - La petición entrante, de donde se extrae el usuario.
   * @returns {Promise<{ downloadUrl: string }>} La URL de descarga firmada.
   */
  @Get(':id/download-url')
  async getDownloadUrl(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.documentsService.getDownloadUrl(id, request.user.userId);
  }

  /**
   * @summary Crea un enlace público para compartir un documento.
   * @description Genera un enlace permanente y no adivinable que puede ser compartido con terceros.
   *              Opcionalmente, puede tener una fecha de expiración.
   * @route POST /api/documents/:id/share-links
   * @param {string} id - El UUID del documento.
   * @param {CreateShareLinkDto} createShareLinkDto - Opciones para el enlace, como la expiración.
   * @param {AuthenticatedRequest} request - La petición entrante.
   * @returns {Promise<{ shareUrl: string }>} La URL pública generada.
   */
  @Post(':id/share-links')
  @HttpCode(HttpStatus.CREATED)
  async createShareLink(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() createShareLinkDto: CreateShareLinkDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.documentsService.createShareLink(id, request.user.userId, createShareLinkDto);
  }

  /**
   * @summary Ejecuta una acción específica sobre un documento.
   * @description Un endpoint genérico para realizar acciones como "enviar por email", "enviar a Google Drive", etc.
   *              Desacopla la API de las implementaciones específicas de cada acción.
   * @route POST /api/documents/:id/actions
   * @param {string} id - El UUID del documento.
   * @param {object} actionPayload - Un cuerpo que contiene 'actionType' (ej. "email") y un 'payload' con los datos necesarios (ej. { to: "destinatario@email.com" }).
   * @param {AuthenticatedRequest} request - La petición entrante.
   * @returns {Promise<{ message: string }>} Un mensaje de confirmación de la acción.
   */
  @Post(':id/actions')
  @HttpCode(HttpStatus.ACCEPTED) // 202 Aceptado, ya que algunas acciones pueden ser asíncronas.
  async executeAction(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() actionPayload: { actionType: string; payload: any },
    @Req() request: AuthenticatedRequest,
  ) {
    return this.documentsService.executeAction(id, actionPayload.actionType, actionPayload.payload, request.user.userId);
  }

  /**
   * @summary Endpoint público para acceder a un documento a través de un enlace de compartición.
   * @description Este endpoint es llamado por un usuario que tiene un enlace público. Verifica el token,
   *              registra el acceso y luego redirige al usuario a una URL de descarga temporal.
   * @route GET /shared/:token
   * @public
   */
  @Get('shared/:token')
  async accessSharedDocument(@Param('token') token: string, @Res() response: Response) {
    // Nota: Este método se coloca en un controlador separado o se excluye del Guard global
    // para que sea públicamente accesible. Por simplicidad, lo incluimos aquí
    // y asumimos que se ha configurado la exclusión del Guard para esta ruta específica.

    // La lógica de verificación del token y generación de la URL de descarga estaría en el servicio.
    // const downloadUrl = await this.documentsService.getSharedDocumentUrl(token);

    // response.redirect(302, downloadUrl);

    // Por ahora, devolvemos un placeholder.
    response.status(200).send(`Accediendo al documento compartido con el token: ${token}. La redirección a la descarga iría aquí.`);
  }

  // ... (Aquí irían otros endpoints necesarios como DELETE, PATCH para metadatos, etc.)
}
