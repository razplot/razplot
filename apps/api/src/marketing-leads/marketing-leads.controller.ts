import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseUUIDPipe, HttpCode, HttpStatus } from '@nestjs/common';
import { MarketingLeadsService } from './marketing-leads.service';
import { IngestLeadsDto } from './dto/ingest-leads.dto';
import { UpdateMarketingLeadDto } from './dto/update-marketing-lead.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
// Crearemos este Guard personalizado para la ingesta de datos
// import { ApiKeyGuard } from '../auth/guards/api-key.guard';

/**
 * @class MarketingLeadsController
 * @description Gestiona todos los endpoints relacionados con los leads de marketing.
 */
@Controller('marketing-leads')
export class MarketingLeadsController {
  constructor(private readonly marketingLeadsService: MarketingLeadsService) {}

  /**
   * @summary Endpoint para la ingesta masiva de leads.
   * @description Protegido por una clave de API. Usado por el servicio externo para enviar nuevos leads.
   * @param {IngestLeadsDto} ingestLeadsDto - El payload con la lista de leads.
   */
  @Post('ingest')
  // @UseGuards(ApiKeyGuard) // Descomentar cuando el Guard de API Key esté implementado
  @HttpCode(HttpStatus.ACCEPTED) // 202: Aceptado, el procesamiento será asíncrono.
  ingestLeads(@Body() ingestLeadsDto: IngestLeadsDto) {
    // Para no bloquear la respuesta, podrías mover el procesamiento a una cola de trabajos.
    // Por ahora, lo ejecutamos directamente.
    return this.marketingLeadsService.ingestLeads(ingestLeadsDto);
  }

  /**
   * @summary Endpoint público para procesar la desuscripción.
   * @description Este endpoint es llamado por el enlace de "un solo clic" en los correos de marketing.
   *              NO debe estar protegido por autenticación.
   * @param {string} token - El token de desuscripción único del lead.
   * @returns Un mensaje de confirmación para el usuario final.
   */
  @Get('unsubscribe/:token')
  async unsubscribe(@Param('token', ParseUUIDPipe) token: string) {
    const result = await this.marketingLeadsService.unsubscribeByToken(token);
    // En una aplicación real, esto debería retornar una página HTML amigable.
    return `<h1>Desuscripción Confirmada</h1><p>La dirección de correo electrónico ${result.email} ha sido eliminada de nuestra lista de marketing. No recibirás más comunicaciones.</p>`;
  }

  // --- Endpoints de Gestión para el Panel de Administración ---

  /**
   * @summary Obtiene todos los leads (con filtros y paginación).
   * @description Protegido por JWT, solo para administradores.
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(/* @Query() queryParams: ... */) {
    // return this.marketingLeadsService.findAll(queryParams);
    return "Endpoint para listar todos los leads (protegido)";
  }

  /**
   * @summary Obtiene un lead específico.
   * @description Protegido por JWT.
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    // return this.marketingLeadsService.findOne(id);
    return `Endpoint para obtener el lead ${id} (protegido)`;
  }

  // ... (Endpoints PATCH y DELETE también protegidos por JwtAuthGuard)
}
