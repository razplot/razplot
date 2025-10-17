import { Controller, Post, Get, Body, Req, Res } from '@nestjs/common';
import { WhatsappGatewayService } from './whatsapp-gateway.service';
import { Request, Response } from 'express';

/**
 * @class WhatsappGatewayController
 * @description Controlador para manejar las interacciones de webhook con la API de WhatsApp.
 */
@Controller('webhooks/whatsapp')
export class WhatsappGatewayController {
  constructor(private readonly gatewayService: WhatsappGatewayService) {}

  /**
   * @summary Endpoint de verificación para la configuración del webhook de Meta.
   * @description Meta envía una petición GET a esta URL durante la configuración
   *              para verificar que el endpoint es válido.
   * @param {Request} request - La petición entrante.
   * @param {Response} response - La respuesta saliente.
   */
  @Get()
  verifyWebhook(@Req() request: Request, @Res() response: Response) {
    const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
    const mode = request.query['hub.mode'];
    const token = request.query['hub.verify_token'];
    const challenge = request.query['hub.challenge'];

    if (mode && token) {
      if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('Webhook verificado exitosamente!');
        response.status(200).send(challenge);
      } else {
        response.sendStatus(403);
      }
    }
  }

  /**
   * @summary Endpoint para recibir notificaciones de webhook de WhatsApp.
   * @description Recibe todos los eventos (mensajes entrantes, actualizaciones de estado)
   *              y los pasa al servicio para su procesamiento asíncrono.
   * @param {any} payload - El cuerpo del webhook.
   * @param {Response} response - El objeto de respuesta.
   */
  @Post()
  handleIncomingMessage(@Body() payload: any, @Res() response: Response) {
    // No procesar aquí. Pasa el trabajo al servicio y responde inmediatamente.
    // Esto es crucial para que la API de Meta no marque nuestro webhook como "no saludable".
    this.gatewayService.processIncomingPayload(payload);

    // Responde 200 OK a Meta para confirmar la recepción.
    response.sendStatus(200);
  }
}
