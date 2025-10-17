import { Module } from '@nestjs/common';
import { WhatsappGatewayController } from './whatsapp-gateway.controller';
import { WhatsappGatewayService } from './whatsapp-gateway.service';

@Module({
  controllers: [WhatsappGatewayController],
  providers: [WhatsappGatewayService]
})
export class WhatsappGatewayModule {}
