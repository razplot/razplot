import { Controller, Get, Post, Body, Param, UseGuards, Req, Query, ParseIntPipe } from '@nestjs/common';
import { ThreadsService } from './threads.service';
import { CreateThreadDto } from './dto/create-thread.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
// ... Interfaz AuthenticatedRequest

@Controller('community/threads')
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  /**
   * @summary Crea un nuevo hilo de discusión.
   * @description Endpoint protegido para que usuarios autenticados creen hilos.
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createThreadDto: CreateThreadDto, @Req() request: AuthenticatedRequest) {
    return this.threadsService.create(createThreadDto, request.user.userId);
  }

  /**
   * @summary Obtiene los hilos de una categoría.
   * @description Endpoint público para listar hilos.
   */
  @Get('category/:categoryId')
  findAllByCategory(
    @Param('categoryId', ParseIntPipe) categoryId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
  ) {
    return this.threadsService.findAllByCategory(categoryId, page);
  }

  // ... (otros endpoints como GET /:slug)
}
