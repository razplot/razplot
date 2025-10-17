import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, NotFoundException, ParseUUIDPipe } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { UpdateClientProfileDto } from './dto/update-client-profile.dto';
import { CreateClientAddressDto } from './dto/create-client-address.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  // ... (Endpoints CRUD para clients que ya creamos) ...

  // --- ENDPOINTS NUEVOS PARA PERFILES Y DIRECCIONES ---

  /**
   * @summary Obtiene el perfil de un cliente específico.
   * @description Retorna el perfil de preferencias y datos cadastrales de un cliente. Si no existe, crea uno vacío.
   * @param {string} id - El UUID del cliente.
   * @returns {Promise<any>} El objeto del perfil del cliente.
   */
  @Get(':id/profile')
  findProfile(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.clientsService.findProfile(id, request.user.userId);
  }

  /**
   * @summary Actualiza el perfil de un cliente.
   * @description Modifica las preferencias o datos cadastrales de un cliente.
   * @param {string} id - El UUID del cliente.
   * @param {UpdateClientProfileDto} updateProfileDto - Los datos a actualizar.
   * @returns {Promise<any>} El perfil del cliente actualizado.
   */
  @Patch(':id/profile')
  updateProfile(@Param('id', ParseUUIDPipe) id: string, @Body() updateProfileDto: UpdateClientProfileDto, @Req() request: AuthenticatedRequest) {
    return this.clientsService.updateProfile(id, updateProfileDto, request.user.userId);
  }

  /**
   * @summary Añade una dirección a un cliente.
   * @description Crea y asocia una nueva dirección postal a un cliente.
   * @param {string} id - El UUID del cliente.
   * @param {CreateClientAddressDto} addressDto - Los datos de la nueva dirección.
   * @returns {Promise<any>} La dirección recién creada.
   */
  @Post(':id/addresses')
  addAddress(@Param('id', ParseUUIDPipe) id: string, @Body() addressDto: CreateClientAddressDto, @Req() request: AuthenticatedRequest) {
    return this.clientsService.addAddress(id, addressDto, request.user.userId);
  }
}
