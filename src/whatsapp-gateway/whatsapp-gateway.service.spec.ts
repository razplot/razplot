import { Test, TestingModule } from '@nestjs/testing';
import { WhatsappGatewayService } from './whatsapp-gateway.service';

describe('WhatsappGatewayService', () => {
  let service: WhatsappGatewayService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WhatsappGatewayService],
    }).compile();

    service = module.get<WhatsappGatewayService>(WhatsappGatewayService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
