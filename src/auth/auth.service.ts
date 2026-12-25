import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service.js';
import { RegisterDto } from '../users/dto/register.dto.js';
import { LoginDto } from '../users/dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create(
      dto.name,
      dto.email,
      dto.password,
      dto.role ?? 'patient',
    );
    return {
      user: this.sanitize(user),
      token: await this.signToken(user),
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const validPassword = await bcrypt.compare(dto.password, user.password);
    if (!validPassword) throw new UnauthorizedException('Invalid credentials');
    return {
      user: this.sanitize(user),
      token: await this.signToken(user),
    };
  }

  private async signToken(user: {
    id: number;
    name: string;
    email: string;
    role: string;
  }) {
    return this.jwtService.signAsync({
      sub: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  }

  private sanitize(user: {
    id: number;
    name: string;
    email: string;
    password: string;
    role: string;
  }) {
    const { password, ...rest } = user;
    return rest;
  }
}
