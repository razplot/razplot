import { Controller, Get, Param, Query, Req, Res, ParseUUIDPipe } from '@nestjs/common';
import { Request, Response } from 'express';
import { TrackingService } from './tracking.service';

/**
 * @class TrackingController
 * @description Controlador público para gestionar los eventos de tracking de clics en campañas.
 */
@Controller('track')
export class TrackingController {
  constructor(private readonly trackingService: TrackingService) {}

  /**
   * @summary Endpoint de tracking de clics y redirección a landing pages.
   * @description Este es el destino del 'tracking_link' en los emails. Captura los datos del clic,
   *              inicia el registro de la visita de forma asíncrona y redirige inmediatamente
   *              al usuario a la landing page final de la campaña en el frontend del asociado.
   * @route GET /api/track/:campaignId?lead_id=<leadId>
   * @param {string} campaignId - El UUID de la campaña.
   * @param {string} leadId - El UUID del lead que hizo clic.
   * @param {Request} request - La petición HTTP original para obtener la IP y el User-Agent.
   * @param {Response} response - El objeto de respuesta de Express, usado para ejecutar la redirección.
   */
  @Get(':campaignId')
  trackVisitAndRedirect(
    @Param('campaignId', ParseUUIDPipe) campaignId: string,
    @Query('lead_id', ParseUUIDPipe) leadId: string,
    @Req() request: Request,
    @Res() response: Response,
  ): void {
    // Extraemos la información relevante de la petición.
    const visitorIp = request.ip;
    const userAgent = request.headers['user-agent'];

    // Iniciamos el registro de la visita de forma asíncrona ("fire-and-forget").
    // No usamos 'await' aquí intencionadamente para que la respuesta de redirección
    // sea inmediata y no espere a que la base de datos termine de escribir.
    this.trackingService.logVisit({
      campaignId,
      leadId,
      visitorIp,
      userAgent,
    });

    // Construimos la URL de destino final. Esta debe apuntar al frontend del asociado,
    // que sabrá cómo renderizar la página de la campaña.
    // La URL base del frontend del asociado debería estar en una variable de entorno.
    const baseUrl = process.env.ASSOCIATED_WEBSITE_URL || 'http://localhost:4200'; // fallback para desarrollo
    const finalUrl = `${baseUrl}/campaigns/${campaignId}?lead=${leadId}`;

    // Ejecutamos la redirección.
    response.redirect(302, finalUrl);
  }
}
