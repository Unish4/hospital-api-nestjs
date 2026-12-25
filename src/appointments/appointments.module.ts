import { Module } from '@nestjs/common';
import { AppointmentsService } from './appointments.service.js';
import { AppointmentsController } from './appointments.controller.js';
import { AppointmentListener } from './appointment.listener.js';

@Module({
  providers: [AppointmentsService, AppointmentListener],
  controllers: [AppointmentsController],
})
export class AppointmentsModule {}
