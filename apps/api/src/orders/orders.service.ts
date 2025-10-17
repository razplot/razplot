import { Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { supabaseService } from '@razplot/shared/supabase-client';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

/**
 * @class OrdersService
 * @description Provee la lógica de negocio para gestionar los pedidos.
 *              Todas las operaciones están diseñadas para ser conscientes del multi-tenancy,
 *              asegurando que un usuario solo pueda operar sobre los datos de su propio tenant.
 */
@Injectable()
export class OrdersService {
  private readonly supabase = supabaseService.client;

  /**
   * @private
   * @summary Obtiene el tenant_id de un usuario a partir de su ID.
   * @description Este es un helper de seguridad crucial para asegurar que todas las operaciones
   *              posteriores se filtren correctamente por el tenant del usuario autenticado.
   * @param {string} userId - El UUID del usuario (obtenido del token JWT).
   * @throws {UnauthorizedException} Si el perfil del usuario o su tenant no se pueden encontrar.
   * @returns {Promise<string>} El UUID del tenant del usuario.
   */
  private async _getUserTenantId(userId: string): Promise<string> {
    const { data: profile, error } = await this.supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', userId)
      .single();

    if (error || !profile || !profile.tenant_id) {
      throw new UnauthorizedException('No se pudo determinar la organización del usuario.');
    }
    return profile.tenant_id;
  }

  /**
   * @summary Crea un nuevo pedido para un cliente.
   * @param {CreateOrderDto} createOrderDto - Los datos del nuevo pedido.
   * @param {string} userId - El ID del usuario que crea el pedido.
   * @returns {Promise<any>} El objeto del pedido recién creado.
   */
  async create(createOrderDto: CreateOrderDto, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('orders')
      .insert([{ ...createOrderDto, tenant_id: tenantId }])
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al crear el pedido: ${error.message}`);
    }
    return data;
  }

  /**
   * @summary Obtiene todos los pedidos de un tenant.
   * @param {string} userId - El ID del usuario que solicita la lista.
   * @returns {Promise<any[]>} Un array con todos los pedidos del tenant.
   */
  async findAll(userId: string): Promise<any[]> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('orders')
      .select('*, client:clients(name, email)') // Incluye información del cliente relacionado
      .eq('tenant_id', tenantId);

    if (error) {
      throw new InternalServerErrorException(`Error al buscar los pedidos: ${error.message}`);
    }
    return data;
  }

  /**
   * @summary Obtiene un único pedido por su ID.
   * @param {string} id - El UUID del pedido a buscar.
   * @param {string} userId - El ID del usuario que realiza la solicitud.
   * @returns {Promise<any | null>} El objeto del pedido o null si no se encuentra.
   */
  async findOne(id: string, userId: string): Promise<any | null> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('orders')
      .select('*, client:clients(*), events:order_events(*)')
      .eq('id', id)
      .eq('tenant_id', tenantId) // Doble chequeo de seguridad
      .single();

    if (error && error.code !== 'PGRST116') { // Ignora el error "cero filas encontradas"
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  /**
   * @summary Actualiza los datos de un pedido.
   * @param {string} id - El ID del pedido a actualizar.
   * @param {UpdateOrderDto} updateOrderDto - Los campos a modificar.
   * @param {string} userId - El ID del usuario que realiza la actualización.
   * @returns {Promise<any>} El objeto del pedido actualizado.
   */
  async update(id: string, updateOrderDto: UpdateOrderDto, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase
      .from('orders')
      .update(updateOrderDto)
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(`Error al actualizar el pedido: ${error.message}`);
    }
    if (!data) {
      throw new NotFoundException(`Pedido con ID "${id}" no encontrado en tu organización.`);
    }
    return data;
  }

  /**
   * @summary Elimina un pedido.
   * @param {string} id - El ID del pedido a eliminar.
   * @param {string} userId - El ID del usuario que realiza la eliminación.
   * @returns {Promise<{ message: string }>} Un mensaje de confirmación.
   */
  async remove(id: string, userId: string): Promise<{ message: string }> {
    const tenantId = await this._getUserTenantId(userId);

    const { error, count } = await this.supabase
      .from('orders')
      .delete({ count: 'exact' })
      .eq('id', id)
      .eq('tenant_id', tenantId);

    if (error) {
      throw new InternalServerErrorException(`Error al eliminar el pedido: ${error.message}`);
    }
    if (count === 0) {
      throw new NotFoundException(`Pedido con ID "${id}" no encontrado en tu organización.`);
    }
    return { message: `Pedido con ID "${id}" eliminado exitosamente.` };
  }

  /**
   * @summary Actualiza el estado de un pedido y registra el evento en el historial.
   * @description Utiliza una función RPC de la base de datos para asegurar una operación atómica.
   * @param {string} orderId - El ID del pedido.
   * @param {string} userId - El ID del usuario que realiza la acción.
   * @param {UpdateOrderStatusDto} statusUpdateDto - La información del nuevo estado.
   * @returns {Promise<any>} El resultado de la operación.
   */
  async updateStatus(orderId: string, userId: string, statusUpdateDto: UpdateOrderStatusDto): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);

    const { data, error } = await this.supabase.rpc('update_order_status_and_log_event', {
      p_order_id: orderId,
      p_tenant_id: tenantId,
      p_new_status: statusUpdateDto.status,
      p_description: statusUpdateDto.description,
      p_metadata: statusUpdateDto.metadata || {},
    });

    if (error) {
      // Traducir el error de la base de datos a un error HTTP apropiado.
      if (error.message.includes('Pedido no encontrado o no autorizado')) {
        throw new NotFoundException(error.message);
      }
      throw new InternalServerErrorException(`Error al actualizar el estado del pedido: ${error.message}`);
    }
    return { message: 'Estado del pedido actualizado exitosamente.', data };
  }

  /**
   * @summary Obtiene el historial de un pedido por su token de seguimiento público.
   * @description No requiere autenticación, es para la página de seguimiento del cliente.
   * @param {string} trackingToken - El UUID de seguimiento único del pedido.
   * @returns {Promise<any>} Los detalles públicos del pedido y su historial de eventos.
   */
  async findByTrackingToken(trackingToken: string): Promise<any> {
    const { data, error } = await this.supabase
      .from('orders')
      .select(`
        id,
        status,
        created_at,
        tracking_token,
        client:clients(name),
        events:order_events(status, description, created_at, metadata)
      `)
      .eq('tracking_token', trackingToken)
      .single();

    if (error || !data) {
      throw new NotFoundException('Pedido no encontrado o el enlace de seguimiento es inválido.');
    }

    if(data.events) {
      data.events.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }

    return data;
  }
}
