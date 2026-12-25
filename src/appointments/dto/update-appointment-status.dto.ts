import { IsIn } from 'class-validator';

export class UpdateAppointmentStatusDto {
  @IsIn(['confirmed', 'completed', 'cancelled']) status: string;
}
