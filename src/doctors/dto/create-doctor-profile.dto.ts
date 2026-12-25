import { IsString, IsNotEmpty, IsInt, Min, IsOptional } from 'class-validator';

export class CreateDoctorProfileDto {
  @IsString() @IsNotEmpty() specialization: string;
  @IsOptional() @IsString() bio?: string;
  @IsInt() @Min(0) consultationFee: number;
}
