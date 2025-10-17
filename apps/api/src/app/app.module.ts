// apps/api/src/app/app.module.ts
    import { Module } from '@nestjs/common';
    import { AppController } from './app.controller';
    import { AppService } from './app.service';
    import { PostsModule } from '../posts/posts.module'; // Nx debería haber añadido esto
    import { AuthModule } from '../auth/auth.module'; // <-- Añade esta línea

    @Module({
      imports: [PostsModule, AuthModule], // <-- Y añádelo aquí
      controllers: [AppController],
      providers: [AppService],
    })
    export class AppModule {}
