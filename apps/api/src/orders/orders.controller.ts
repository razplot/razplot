import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, NotFoundException, ParseUUIDPipe } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

/**
 * @interface AuthenticatedRequest
 * @description Extiende la interfaz Request de Express para incluir el objeto 'user'
 *              que es inyectado por nuestra estrategia de Passport JWT después de validar el token.
 */
interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

/**
 * @class OrdersController
 * @description Controlador para gestionar todos los endpoints relacionados con los pedidos.
 */
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * @summary Crea un nuevo pedido.
   * @description Endpoint protegido para que un asociado cree un nuevo pedido.
   * @route POST /api/orders
   * @protected
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createOrderDto: CreateOrderDto, @Req() request: AuthenticatedRequest) {
    return this.ordersService.create(createOrderDto, request.user.userId);
  }

  /**
   * @summary Obtiene todos los pedidos del tenant.
   * @description Endpoint protegido que devuelve una lista de todos los pedidos del asociado autenticado.
   * @route GET /api/orders
   * @protected
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() request: AuthenticatedRequest) {
    return this.ordersService.findAll(request.user.userId);
  }

  /**
   * @summary Endpoint público para el seguimiento de pedidos por token.
   * @description No requiere autenticación. Permite a cualquier persona con el enlace
   *              ver el historial de estado de un pedido.
   * @route GET /api/orders/track/:token
   * @public
   */
  @Get('track/:token')
  findByTrackingToken(@Param('token', ParseUUIDPipe) token: string) {
    return this.ordersService.findByTrackingToken(token);
  }


  /**
   * @summary Obtiene un pedido específico por su ID.
   * @description Endpoint protegido para ver los detalles completos de un pedido.
   * @route GET /api/orders/:id
   * @protected
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    const order = await this.ordersService.findOne(id, request.user.userId);
    if (!order) {
      throw new NotFoundException(`Pedido con ID "${id}" no encontrado.`);
    }
    return order;
  }

  /**
   * @summary Actualiza los datos de un pedido.
   * @description Endpoint protegido para modificar los detalles de un pedido.
   * @route PATCH /api/orders/:id
   * @protected
   */
  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateOrderDto: UpdateOrderDto, @Req() request: AuthenticatedRequest) {
    return this.ordersService.update(id, updateOrderDto, request.user.userId);
  }

  /**
   * @summary Actualiza el estado de un pedido.
   * @description Endpoint protegido para que el asociado haga avanzar el pedido en su ciclo de vida y registre un evento.
   * @route PATCH /api/orders/:id/status
   * @protected
   */
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() statusUpdateDto: UpdateOrderStatusDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.ordersService.updateStatus(id, request.user.userId, statusUpdateDto);
  }

  /**
   * @summary Elimina un pedido.
   * @description Endpoint protegido para eliminar un pedido.
   * @route DELETE /api/orders/:id
   * @protected
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    return this.ordersService.remove(id, request.user.userId);
  }
}
