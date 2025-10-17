import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, NotFoundException, ParseUUIDPipe } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { Request } from 'express';

interface AuthenticatedRequest extends Request {
  user: {
    userId: string;
    email: string;
  };
}

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  // --- RUTAS PÚBLICAS (para el blog) ---

  @Get('published')
  findAllPublished() {
    return this.postsService.findAllPublished();
  }

  // --- RUTAS PROTEGIDAS (para el panel de admin) ---

  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Body() createPostDto: CreatePostDto, @Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    return this.postsService.create(createPostDto, userId);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  findAll(@Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    return this.postsService.findAll(userId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    const post = await this.postsService.findOne(id, userId);
    if (!post) {
      throw new NotFoundException(`Post con ID "${id}" no encontrado.`);
    }
    return post;
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updatePostDto: UpdatePostDto, @Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    return this.postsService.update(id, updatePostDto, userId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() request: AuthenticatedRequest) {
    const userId = request.user.userId;
    return this.postsService.remove(id, userId);
  }
}
