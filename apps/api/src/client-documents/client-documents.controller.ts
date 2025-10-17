import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { ClientDocumentsService } from './client-documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// ... interfaz AuthenticatedRequest ...

@Controller('client-documents')
@UseGuards(JwtAuthGuard)
export class ClientDocumentsController {
  constructor(private readonly clientDocumentsService: ClientDocumentsService) {}

  /**
   * @summary Registra un nuevo documento para un cliente.
   * @description Llamado por el frontend después de que la subida a Supabase Storage es exitosa.
   * @param {string} clientId - El ID del cliente al que pertenece el documento.
   * @param {CreateDocumentDto} createDto - Metadatos del archivo subido.
   * @param {AuthenticatedRequest} request - La petición autenticada.
   */
  @Post('client/:clientId')
  create(
    @Param('clientId', ParseUUIDPipe) clientId: string,
    @Body() createDto: CreateDocumentDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.clientDocumentsService.create(clientId, createDto, request.user.userId);
  }

  /**
   * @summary Lista todos los documentos de un cliente.
   * @param {string} clientId - El ID del cliente.
   * @param {AuthenticatedRequest} request - La petición autenticada.
   */
  @Get('client/:clientId')
  findAllByClient(@Param('clientId', ParseUUIDPipe) clientId: string, @Req() request: AuthenticatedRequest) {
    return this.clientDocumentsService.findAllByClient(clientId, request.user.userId);
  }

  /**
   * @summary Obtiene una URL de descarga segura para un documento.
   * @description Genera una URL firmada de corta duración. Ideal para descargar o compartir.
   * @param {string} id - El ID del documento.
   * @param {AuthenticatedRequest} request - La petición autenticada.
   */
  @Get(':id/download-url')
  getSignedDownloadUrl(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.clientDocumentsService.getSignedDownloadUrl(
