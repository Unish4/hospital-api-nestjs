import {
  Body,
  Controller,
  Get,
  Post,
  Param,
  Query,
  UseGuards,
  Delete,
  UseInterceptors,
} from '@nestjs/common';
import { DoctorsService } from './doctors.service.js';
import { QueryDoctorsDto } from './dto/query-doctors.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto.js';
import { type AuthUser, CurrentUser } from '../auth/current-user.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';

@Controller('doctors')
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(30000)
  findAll(@Query() query: QueryDoctorsDto) {
    return this.doctorsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.doctorsService.findOne(Number(id));
  }

  @Post('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('doctor')
  createProfile(
    @Body() dto: CreateDoctorProfileDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.doctorsService.createProfile(user.id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.doctorsService.remove(+id, user.id);
  }
}
