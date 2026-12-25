import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { CloudinaryService } from './cloudinary/cloudinary.service.js';
import { CloudinaryModule } from './cloudinary/cloudinary.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DoctorsModule } from './doctors/doctors.module.js';

@Module({
  imports: [PrismaModule, CloudinaryModule, UsersModule, AuthModule, DoctorsModule],
  controllers: [AppController],
  providers: [AppService, CloudinaryService],
})
export class AppModule {}
