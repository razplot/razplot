// apps/api/src/whatsapp-gateway/whatsapp-gateway.controller.ts
import { Controller, Post, Get, Body, Req, Res } from '@nestjs/common';
import { WhatsappGatewayService } from './whatsapp-gateway.service';

@Controller('webhooks/whatsapp')
export class WhatsappGatewayController {
  constructor(private readonly gatewayService: WhatsappGatewayService) {}

  // Endpoint para que Meta verifique nuestra URL
  @Get()
  verifyWebhook(@Req() req, @Res() res) {
    // Lógica de verificación del token de Meta...
    // Si es válido, responde con el 'hub.challenge'
  }

  // Endpoint para recibir los mensajes
  @Post()
  async handleIncomingMessage(@Body() payload: any, @Res() res) {
    // 1. Valida la firma del payload (MUY IMPORTANTE para seguridad)

    // 2. No proceses aquí. Pasa el trabajo al servicio y responde inmediatamente.
    this.gatewayService.processIncomingPayload(payload);

    // 3. Responde 200 OK a Meta para que no reintente.
    res.sendStatus(200);
  }
}
