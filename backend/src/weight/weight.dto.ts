import { IsNumber, IsString, IsOptional, IsDateString, IsBoolean, Min, Max } from 'class-validator';

export class CreateWeightLogDto {
  @IsNumber()
  @Min(20)
  @Max(500)
  weight: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsDateString()
  loggedAt?: string;
}

export class CreateGoalDto {
  @IsNumber()
  @Min(20)
  @Max(500)
  targetWeight: number;

  @IsDateString()
  targetDate: string;

  @IsNumber()
  @Min(0.1)
  @Max(5)
  weeklyTarget: number; // in kg
}

export class UpdateGoalDto {
  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(500)
  targetWeight?: number;

  @IsOptional()
  @IsDateString()
  targetDate?: string;

  @IsOptional()
  @IsNumber()
  @Min(0.1)
  @Max(5)
  weeklyTarget?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
