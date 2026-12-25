import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from '../users/dto/register.dto.js';
import { LoginDto } from '../users/dto/login.dto.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { type AuthUser, CurrentUser } from './current-user.decorator.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post()
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() user: AuthUser) {
    return user;
  }
}
