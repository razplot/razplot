import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { stripeService } from '@razplot/shared/stripe-client'; // Nuestro cliente de Stripe
import { supabaseService } from '@razplot/shared/supabase-client';
import { CreatePayoutDto } from './dto/create-payout.dto';

@Injectable()
export class PaymentsService {
  private supabase = supabaseService.client;

  /**
   * @summary Inicia el proceso de onboarding para un asociado en Stripe Connect.
   * @description Crea una cuenta de Stripe Express y devuelve una URL de onboarding para el asociado.
   * @param {string} tenantId - El ID del tenant que se está registrando.
   * @returns {Promise<{onboardingUrl: string}>} La URL a la que el frontend debe redirigir al usuario.
   */
  async createOnboardingLink(tenantId: string): Promise<{ onboardingUrl: string }> {
    const stripeAccount = await stripeService.createConnectedAccount();

    // Guardar el stripe_account_id en nuestra tabla tenant_wallets
    await this.supabase.from('tenant_wallets').upsert({
      tenant_id: tenantId,
      stripe_account_id: stripeAccount.id,
    });

    const onboardingLink = await stripeService.createAccountLink(stripeAccount.id);
    return { onboardingUrl: onboardingLink.url };
  }

  /**
   * @summary Libera los fondos de un pedido completado al asociado.
   * @description Este método es llamado por el OrdersService cuando un pedido se marca como 'completed'.
   * @param {string} orderId - El ID del pedido.
   * @param {number} amount - El monto a transferir (en centavos).
   * @param {string} tenantId - El ID del tenant que debe recibir los fondos.
   */
  async releaseOrderFunds(orderId: string, amount: number, tenantId: string): Promise<void> {
    const { data: wallet } = await this.supabase.from('tenant_wallets').select('stripe_account_id').eq('tenant_id', tenantId).single();
    if (!wallet) throw new NotFoundException('Billetera del asociado no encontrada.');

    // 1. Llama a Stripe para transferir los fondos
    const transfer = await stripeService.transferToConnectedAccount(wallet.stripe_account_id, amount);

    // 2. Actualiza los saldos en nuestra base de datos
    await this.supabase.rpc('update_wallet_balances_on_release', {
      p_tenant_id: tenantId,
      p_amount: amount,
    });

    // 3. Registra la transacción en el historial
    await this.supabase.from('wallet_transactions').insert({
      tenant_id: tenantId,
      amount: amount,
      type: 'charge',
      status: 'succeeded',
      related_order_id: orderId,
      stripe_transaction_id: transfer.id,
      description: `Fondos liberados del pedido #${orderId.substring(0, 8)}`,
    });
  }

  /**
   * @summary Procesa una solicitud de retiro de fondos por parte de un asociado.
   * @param {string} userId - El ID del usuario que solicita el retiro.
   * @param {CreatePayoutDto} payoutDto - Los detalles del retiro.
   * @returns {Promise<any>} El objeto del retiro creado.
   */
  async requestPayout(userId: string, payoutDto: CreatePayoutDto): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);
    const { data: wallet } = await this.supabase.from('tenant_wallets').select('*').eq('tenant_id', tenantId).single();

    if (!wallet) throw new NotFoundException('Billetera no encontrada.');
    if (!wallet.payouts_enabled) throw new BadRequestException('Los retiros no están habilitados para esta cuenta. Por favor, complete su perfil en Stripe.');
    if (wallet.balance_available < payoutDto.amount) throw new BadRequestException('Saldo insuficiente.');

    // 1. Llama a Stripe para crear el retiro
    const payout = await stripeService.createPayout(wallet.stripe_account_id, payoutDto.amount);

    // 2. Actualiza los saldos y registra la transacción en la DB (idealmente en una transacción de base de datos)
    // ...

    return payout;
  }

  // ... más métodos para manejar webhooks de Stripe, sincronizar saldos, etc.
}
