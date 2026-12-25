import { IsString, IsNotEmpty, IsInt, IsDateString } from 'class-validator';

export class CreateAppointmentDto {
  @IsInt() doctorId: number;
  @IsDateString() date: string;
  @IsString() @IsNotEmpty() reason: string;
}
