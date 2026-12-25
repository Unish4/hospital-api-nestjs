import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
  IsIn,
  IsOptional,
} from 'class-validator';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(30) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(6) password: string;
  @IsOptional() @IsIn(['patient', 'doctor']) role?: string;
}
