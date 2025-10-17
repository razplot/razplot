import { Test, TestingModule } from '@nestjs/testing';
import { WhatsappGatewayController } from './whatsapp-gateway.controller';

describe('WhatsappGatewayController', () => {
  let controller: WhatsappGatewayController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WhatsappGatewayController],
    }).compile();

    controller = module.get<WhatsappGatewayController>(WhatsappGatewayController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
