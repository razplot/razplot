import { Module } from '@nestjs/common';
import { WhatsappGatewayService } from './whatsapp-gateway.service';
import { WhatsappGatewayController } from './whatsapp-gateway.controller';
import { TwilioWhatsappProvider } from '@razplot/shared/whatsapp-provider'; // Importamos la implementación

// Este token de inyección es la clave para la abstracción
export const WHATSAPP_PROVIDER = 'WHATSAPP_PROVIDER';

@Module({
  controllers: [WhatsappGatewayController],
  providers: [
    WhatsappGatewayService,
    {
      // Aquí decidimos qué proveedor inyectar
      provide: WHATSAPP_PROVIDER,
      useFactory: () => {
        const provider = process.env.WHATSAPP_PROVIDER_NAME || 'twilio';
        if (provider === 'twilio') {
          return new TwilioWhatsappProvider();
        }
        // if (provider === 'meta') { return new MetaWhatsappProvider(); }
        throw new Error(`Proveedor de WhatsApp no soportado: ${provider}`);
      },
    },
  ],
  exports: [WhatsappGatewayService], // Exportamos el servicio para que otros módulos puedan usarlo
})
export class WhatsappModule {}
