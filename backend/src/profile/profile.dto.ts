import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(150)
  age?: number;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsNumber()
  @Min(50)
  @Max(300)
  height?: number; // in cm

  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(500)
  currentWeight?: number; // in kg

  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(500)
  goalWeight?: number; // in kg

  @IsOptional()
  @IsString()
  activityLevel?: string; // SEDENTARY, LIGHT, MODERATE, VERY, EXTRA

  @IsOptional()
  @IsString()
  dietPreference?: string; // BALANCED, LOW_CARB, KETO, VEGETARIAN, etc.
}
