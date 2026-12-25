import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateAppointmentDto } from './dto/create-appointment.dto.js';
import { UpdateAppointmentStatusDto } from './dto/update-appointment-status.dto.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  async create(patientId: number, dto: CreateAppointmentDto) {
    const doctor = await this.prisma.doctorProfile.findUnique({
      where: { id: dto.doctorId },
    });
    if (!doctor) throw new NotFoundException(`Doctor not found`);
    const appt = await this.prisma.appointment.create({
      data: {
        patientId,
        doctorId: dto.doctorId,
        date: new Date(dto.date),
        reason: dto.reason,
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        doctor: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });

    this.events.emit('appointment.created', {
      appointmentId: appt.id,
      patientId: appt.patientId,
      doctorId: appt.doctorId,
      date: appt.date,
    });

    return appt;
  }

  async findMine(user: { id: number; role: string }) {
    if (user.role === 'doctor') {
      const profile = await this.prisma.doctorProfile.findUnique({
        where: { userId: user.id },
      });
      if (!profile) return [];
      return this.prisma.appointment.findMany({
        where: { doctorId: profile.id },
        include: { patient: { select: { id: true, name: true, email: true } } },
        orderBy: { date: 'asc' },
      });
    }
    return this.prisma.appointment.findMany({
      where: { patientId: user.id },
      include: {
        doctor: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { date: 'asc' },
    });
  }

  async findAllAdmin() {
    return this.prisma.appointment.findMany({
      include: {
        patient: { select: { id: true, name: true, email: true } },
        doctor: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: number,
    dto: UpdateAppointmentStatusDto,
    user: { id: number; role: string },
  ) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: true,
      },
    });

    if (!appointment) throw new NotFoundException('Appointment not found');

    if (user.role === 'doctor') {
      if (appointment.doctor.userId !== user.id)
        throw new ForbiddenException('Not your appointment');
    } else if (user.role === 'patient') {
      if (appointment.patientId !== user.id)
        throw new ForbiddenException('Not your appointment');

      if (dto.status !== 'cancelled')
        throw new ForbiddenException('Patients can only cancel');
    }

    const appt = await this.prisma.appointment.update({
      where: { id },
      data: { status: dto.status },
    });

    if (appointment.status !== 'cancelled' && appt.status === 'cancelled') {
      this.events.emit('appointment.cancelled', {
        appointmentId: appt.id,
      });
    }

    return appt;
  }
}
