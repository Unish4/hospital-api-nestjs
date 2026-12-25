import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@Injectable()
export class AppointmentListener {
  private readonly logger = new Logger(AppointmentListener.name);

  @OnEvent('appointment.created')
  handleAppointmentCreated(payload: {
    appointmentId: number;
    patientId: number;
    doctorId: number;
    date: Date;
  }) {
    this.logger.log(
      `Appointment #${payload.appointmentId} booked by patient ${payload.patientId} with doctor ${payload.doctorId} on ${payload.date}`,
    );
  }

  @OnEvent('appointment.cancelled')
  handleAppointmentCancelled(payload: { appointmentId: number }) {
    this.logger.log(`Appointment #${payload.appointmentId} cancelled`);
  }
}
