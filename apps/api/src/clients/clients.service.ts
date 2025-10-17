import { Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { CreateClientAddressDto } from './dto/create-client-address.dto';
import { supabaseService } from '@razplot/shared/supabase-client';

@Injectable()
export class ClientsService {
  private supabase = supabaseService.client;

  // ... (métodos create, findAll, findOne, update, remove que ya creamos) ...

  // --- MÉTODOS NUEVOS PARA PERFILES Y DIRECCIONES ---

  /**
   * Obtiene o crea el perfil de un cliente.
   * @param {string} clientId - El UUID del cliente.
   * @param {string} userId - El UUID del usuario autenticado para verificación de tenant.
   * @returns {Promise<any>} El perfil del cliente.
   */
  async findProfile(clientId: string, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);
    // Primero, verificamos que el cliente pertenezca al tenant.
    await this._verifyClientOwnership(clientId, tenantId);

    const { data, error } = await this.supabase
      .from('client_profiles')
      .select('*, default_address:client_addresses(*)')
      .eq('client_id', clientId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw new InternalServerErrorException(error.message);
    }

    // Si no existe perfil, creamos uno vacío para este cliente.
    if (!data) {
      const { data: newProfile, error: creationError } = await this.supabase
        .from('client_profiles')
        .insert({ client_id: clientId, tenant_id: tenantId })
        .select()
        .single();
      if (creationError) throw new InternalServerErrorException(creationError.message);
      return newProfile;
    }

    return data;
  }

  /**
   * Actualiza el perfil de un cliente.
   * @param {string} clientId - El UUID del cliente.
   * @param {UpdateClientProfileDto} updateProfileDto - Los datos a actualizar.
   * @param {string} userId - El UUID del usuario autenticado.
   * @returns {Promise<any>} El perfil actualizado.
   */
  async updateProfile(clientId: string, updateProfileDto: UpdateClientProfileDto, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);
    await this._verifyClientOwnership(clientId, tenantId);

    const { data, error } = await this.supabase
      .from('client_profiles')
      .update(updateProfileDto)
      .eq('client_id', clientId)
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  /**
   * Añade una nueva dirección a un cliente.
   * @param {string} clientId - El UUID del cliente.
   * @param {CreateClientAddressDto} addressDto - Los datos de la nueva dirección.
   * @param {string} userId - El UUID del usuario autenticado.
   * @returns {Promise<any>} La dirección recién creada.
   */
  async addAddress(clientId: string, addressDto: CreateClientAddressDto, userId: string): Promise<any> {
    const tenantId = await this._getUserTenantId(userId);
    await this._verifyClientOwnership(clientId, tenantId);

    const { data, error } = await this.supabase
      .from('client_addresses')
      .insert({ ...addressDto, client_id: clientId, tenant_id: tenantId })
      .select()
      .single();

    if (error) {
      throw new InternalServerErrorException(error.message);
    }
    return data;
  }

  // ... aquí irían los métodos para listar, actualizar y eliminar direcciones.

  /**
   * Helper privado para verificar si un cliente pertenece al tenant del usuario.
   * @private
   */
  private async _verifyClientOwnership(clientId: string, tenantId: string): Promise<void> {
    const { data, error } = await this.supabase
      .from('clients')
      .select('id')
      .eq('id', clientId)
      .eq('tenant_id', tenantId)
      .single();

    if (error || !data) {
      throw new NotFoundException(`Cliente con ID "${clientId}" no encontrado o no pertenece a tu organización.`);
    }
  }

  /**
   * Helper privado para obtener el tenant_id de un usuario.
   * @private
   */
  private async _getUserTenantId(userId: string): Promise<string> {
    const { data: profile, error } = await this.supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', userId)
      .single();

    if (error || !profile || !profile.tenant_id) {
      throw new UnauthorizedException('No se pudo determinar el tenant del usuario.');
    }
    return profile.tenant_id;
  }
}
