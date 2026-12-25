import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { CloudinaryModule } from './cloudinary/cloudinary.module.js';

@Module({
  imports: [PrismaModule, CloudinaryModule],
  controllers: [AppController],
  providers: [AppService, CloudinaryService],
})
export class AppModule {}
