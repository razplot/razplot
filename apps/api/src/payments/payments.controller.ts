import { Controller, Post, Get, Body, Req, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreatePayoutDto } from './dto/create-payout.dto';

// ... interfaz AuthenticatedRequest

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /**
   * @summary Obtiene un enlace de onboarding de Stripe.
   * @description El frontend llama a este endpoint para registrar un nuevo asociado.
   */
  @Post('onboarding-link')
  createOnboardingLink(@Req() request: AuthenticatedRequest) {
    const tenantId = request.user.tenantId; // Asumiendo que el tenantId está en el token
    return this.paymentsService.createOnboardingLink(tenantId);
  }

  /**
   * @summary Solicita un retiro de fondos.
   * @description Un asociado autenticado llama a este endpoint para retirar su saldo disponible.
   */
  @Post('payouts')
  requestPayout(@Req() request: AuthenticatedRequest, @Body() payoutDto: CreatePayoutDto) {
    const userId = request.user.userId;
    return this.paymentsService.requestPayout(userId, payoutDto);
  }

  /**
   * @summary Endpoint para recibir webhooks de Stripe.
   * @description NO protegido por JWT. Stripe usa firmas para la seguridad.
   */
  @Post('stripe-webhooks')
  handleStripeWebhook(@Req() request: Request) {
    const signature = request.headers['stripe-signature'];
    // Llama a un servicio que verifique la firma y procese el evento del webhook
    // (ej. payout.succeeded, payout.failed, account.updated, etc.)
  }
}
