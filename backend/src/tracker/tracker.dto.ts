import { IsNumber, IsString, IsOptional, IsNotEmpty, Min, Max } from 'class-validator';

export class CreateFoodItemDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(0)
  calories: number; // kcal per serving

  @IsNumber()
  @Min(0)
  protein: number; // g

  @IsNumber()
  @Min(0)
  carbs: number; // g

  @IsNumber()
  @Min(0)
  fat: number; // g

  @IsOptional()
  @IsNumber()
  @Min(0)
  fiber?: number; // g

  @IsOptional()
  @IsNumber()
  @Min(1)
  servingSize?: number;

  @IsOptional()
  @IsString()
  unit?: string; // g, ml, etc.

  @IsOptional()
  @IsString()
  barcode?: string;
}

export class LogMealDto {
  @IsNumber()
  foodItemId: number;

  @IsString()
  @IsNotEmpty()
  mealType: string; // BREAKFAST, LUNCH, DINNER, SNACK

  @IsNumber()
  @Min(0.01)
  quantity: number; // multiplier of servingSize
}

export class LogExerciseDto {
  @IsNumber()
  exerciseTypeId: number;

  @IsNumber()
  @Min(1)
  @Max(1440)
  durationMinutes: number;

  @IsOptional()
  @IsString()
  note?: string;
}

export class LogStepsDto {
  @IsNumber()
  @Min(0)
  @Max(100000)
  steps: number;
}
