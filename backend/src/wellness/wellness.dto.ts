import { IsNumber, IsOptional, IsString, Min, Max } from 'class-validator';

export class LogMeasurementDto {
  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(250)
  waist?: number;

  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(250)
  chest?: number;

  @IsOptional()
  @IsNumber()
  @Min(30)
  @Max(250)
  hips?: number;

  @IsOptional()
  @IsNumber()
  @Min(2)
  @Max(70)
  bodyFat?: number; // percentage
}

export class LogMoodDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  mood: number; // 1-5 scale

  @IsNumber()
  @Min(1)
  @Max(5)
  stressLevel: number; // 1-5 scale

  @IsNumber()
  @Min(0)
  @Max(24)
  sleepHours: number;

  @IsOptional()
  @IsString()
  note?: string;
}
