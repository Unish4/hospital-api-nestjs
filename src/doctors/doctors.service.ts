import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryDoctorsDto } from './dto/query-doctors.dto.js';
import { Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { type Cache } from 'cache-manager';
import { CreateDoctorProfileDto } from './dto/create-doctor-profile.dto.js';

@Injectable()
export class DoctorsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  async findAll(query: QueryDoctorsDto) {
    const { page = 1, limit = 10, specialization, search } = query;
    const where: any = {};
    if (specialization)
      where.specialization = { contains: specialization, mode: 'insensitive' };
    if (search)
      where.OR = [
        { specialization: { contains: search, mode: 'insensitive' } },
        { user: { name: { contains: search, mode: 'insensitive' } } },
      ];
    const [items, total] = await Promise.all([
      this.prisma.doctorProfile.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, name: true, email: true, avatar: true } },
        },
      }),
      this.prisma.doctorProfile.count({ where }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    };
  }

  async findOne(id: number) {
    const doctor = await this.prisma.doctorProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });
    if (!doctor) throw new NotFoundException(`Doctor ${id} not found`);
    return doctor;
  }

  async createProfile(userId: number, dto: CreateDoctorProfileDto) {
    const existing = await this.prisma.doctorProfile.findUnique({
      where: { userId },
    });
    if (existing) throw new ConflictException('Doctor profile already exists');
    const doctor = await this.prisma.doctorProfile.create({
      data: {
        ...dto,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    await this.cache.clear();

    return doctor;
  }

  async remove(id: number, userId: number) {
    const doctor = await this.findOne(id);
    if (doctor.userId !== userId)
      throw new ForbiddenException('Not your profile');
    await this.prisma.doctorProfile.delete({
      where: { id },
    });
    await this.cache.clear();
    return { deleted: true };
  }
}
