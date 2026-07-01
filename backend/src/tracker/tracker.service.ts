import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateFoodItemDto, LogMealDto, LogExerciseDto, LogStepsDto } from './tracker.dto';

@Injectable()
export class TrackerService {
  constructor(private readonly prisma: PrismaService) {}

  // --- CALORIE SUMMARY METHODS ---

  async getCaloriesSummary() {
    const user = await this.prisma.user.findUnique({
      where: { id: 1 },
    });

    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    // 1. Calculate BMR (Mifflin-St Jeor Equation)
    const weight = user.currentWeight;
    const height = user.height;
    const age = user.age;
    let bmr = 10 * weight + 6.25 * height - 5 * age;
    if (user.gender === 'MALE') {
      bmr += 5;
    } else if (user.gender === 'FEMALE') {
      bmr -= 161;
    } else {
      bmr -= 80; // Other / Average
    }

    // 2. Adjust for Activity Level
    let activityMultiplier = 1.2; // SEDENTARY
    if (user.activityLevel === 'LIGHT') activityMultiplier = 1.375;
    else if (user.activityLevel === 'MODERATE') activityMultiplier = 1.55;
    else if (user.activityLevel === 'VERY') activityMultiplier = 1.725;
    else if (user.activityLevel === 'EXTRA') activityMultiplier = 1.9;

    const maintenanceCalories = bmr * activityMultiplier;

    // 3. Adjust for Weight Goal (Deficit/Surplus)
    let allowedCalories = maintenanceCalories;
    if (user.goalWeight < user.currentWeight) {
      allowedCalories -= 500; // Deficit for weight loss
    } else if (user.goalWeight > user.currentWeight) {
      allowedCalories += 300; // Surplus for muscle gain
    }
    allowedCalories = Math.round(allowedCalories);

    // 4. Fetch Today's Data
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const mealsToday = await this.prisma.mealLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
      include: { foodItem: true },
    });

    const exercisesToday = await this.prisma.exerciseLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    const stepsToday = await this.prisma.stepLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    // 5. Aggregate Consumed Macros and Calories
    let caloriesConsumed = 0;
    let proteinConsumed = 0;
    let carbsConsumed = 0;
    let fatConsumed = 0;
    let fiberConsumed = 0;

    for (const m of mealsToday) {
      caloriesConsumed += m.calories;
      proteinConsumed += m.foodItem.protein * m.quantity;
      carbsConsumed += m.foodItem.carbs * m.quantity;
      fatConsumed += m.foodItem.fat * m.quantity;
      fiberConsumed += m.foodItem.fiber * m.quantity;
    }

    // Round values
    caloriesConsumed = Math.round(caloriesConsumed);
    proteinConsumed = Math.round(proteinConsumed * 10) / 10;
    carbsConsumed = Math.round(carbsConsumed * 10) / 10;
    fatConsumed = Math.round(fatConsumed * 10) / 10;
    fiberConsumed = Math.round(fiberConsumed * 10) / 10;

    // 6. Aggregate Burned Calories
    let caloriesBurned = 0;
    for (const ex of exercisesToday) {
      caloriesBurned += ex.caloriesBurned;
    }
    for (const st of stepsToday) {
      caloriesBurned += st.caloriesBurned;
    }
    caloriesBurned = Math.round(caloriesBurned);

    // 7. Calculate Target Macros based on Preference
    // Defaults to BALANCED
    let carbPercent = 0.5;
    let proteinPercent = 0.2;
    let fatPercent = 0.3;

    if (user.dietPreference === 'LOW_CARB') {
      carbPercent = 0.25;
      proteinPercent = 0.35;
      fatPercent = 0.4;
    } else if (user.dietPreference === 'KETO') {
      carbPercent = 0.05;
      proteinPercent = 0.25;
      fatPercent = 0.7;
    } else if (user.dietPreference === 'VEGAN' || user.dietPreference === 'VEGETARIAN') {
      carbPercent = 0.55;
      proteinPercent = 0.15;
      fatPercent = 0.3;
    }

    const targetCarbsG = Math.round((allowedCalories * carbPercent) / 4);
    const targetProteinG = Math.round((allowedCalories * proteinPercent) / 4);
    const targetFatG = Math.round((allowedCalories * fatPercent) / 9);
    const targetFiberG = 30; // standard daily recommendation

    return {
      allowedCalories,
      caloriesConsumed,
      caloriesBurned,
      remainingCalories: allowedCalories - caloriesConsumed + caloriesBurned,
      consumedMacros: {
        protein: proteinConsumed,
        carbs: carbsConsumed,
        fat: fatConsumed,
        fiber: fiberConsumed,
      },
      targetMacros: {
        protein: targetProteinG,
        carbs: targetCarbsG,
        fat: targetFatG,
        fiber: targetFiberG,
      },
    };
  }

  // --- FOOD METHODS ---

  async searchFood(query: string) {
    if (!query) {
      return this.prisma.foodItem.findMany({ take: 20 });
    }
    return this.prisma.foodItem.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
      },
      take: 20,
    });
  }

  async getFoodByBarcode(barcode: string) {
    const food = await this.prisma.foodItem.findUnique({
      where: { barcode },
    });
    if (!food) {
      throw new NotFoundException(`Food item with barcode ${barcode} not found.`);
    }
    return food;
  }

  async createCustomFood(dto: CreateFoodItemDto) {
    return this.prisma.foodItem.create({
      data: {
        name: dto.name,
        calories: dto.calories,
        protein: dto.protein,
        carbs: dto.carbs,
        fat: dto.fat,
        fiber: dto.fiber || 0,
        servingSize: dto.servingSize || 100,
        unit: dto.unit || 'g',
        barcode: dto.barcode || `custom_${Date.now()}`,
      },
    });
  }

  // --- MEAL LOG METHODS ---

  async getMealsToday() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    return this.prisma.mealLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
      include: { foodItem: true },
      orderBy: { loggedAt: 'desc' },
    });
  }

  async logMeal(dto: LogMealDto) {
    const food = await this.prisma.foodItem.findUnique({
      where: { id: dto.foodItemId },
    });

    if (!food) {
      throw new NotFoundException(`Food item with ID ${dto.foodItemId} not found.`);
    }

    const calculatedCalories = food.calories * dto.quantity;

    return this.prisma.mealLog.create({
      data: {
        userId: 1,
        foodItemId: dto.foodItemId,
        mealType: dto.mealType,
        quantity: dto.quantity,
        calories: calculatedCalories,
      },
      include: { foodItem: true },
    });
  }

  async removeMeal(id: number) {
    const meal = await this.prisma.mealLog.findFirst({
      where: { id, userId: 1 },
    });

    if (!meal) {
      throw new NotFoundException(`Meal log with ID ${id} not found.`);
    }

    await this.prisma.mealLog.delete({ where: { id } });
    return { message: 'Meal log deleted successfully' };
  }

  // --- EXERCISE METHODS ---

  async getExerciseTypes(category?: string) {
    if (category) {
      return this.prisma.exerciseType.findMany({
        where: { category },
      });
    }
    return this.prisma.exerciseType.findMany();
  }

  async getExerciseLogsToday() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    return this.prisma.exerciseLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
      include: { exerciseType: true },
      orderBy: { loggedAt: 'desc' },
    });
  }

  async logExercise(dto: LogExerciseDto) {
    const exType = await this.prisma.exerciseType.findUnique({
      where: { id: dto.exerciseTypeId },
    });

    if (!exType) {
      throw new NotFoundException(`Exercise type with ID ${dto.exerciseTypeId} not found.`);
    }

    const user = await this.prisma.user.findUnique({ where: { id: 1 } });
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    // Calories burned formula: MET * weight_in_kg * duration_in_hours
    const durationHours = dto.durationMinutes / 60;
    const caloriesBurned = exType.metValue * user.currentWeight * durationHours;

    return this.prisma.exerciseLog.create({
      data: {
        userId: 1,
        exerciseTypeId: dto.exerciseTypeId,
        durationMinutes: dto.durationMinutes,
        caloriesBurned: Math.round(caloriesBurned * 10) / 10,
        note: dto.note,
      },
      include: { exerciseType: true },
    });
  }

  async removeExercise(id: number) {
    const log = await this.prisma.exerciseLog.findFirst({
      where: { id, userId: 1 },
    });

    if (!log) {
      throw new NotFoundException(`Exercise log with ID ${id} not found.`);
    }

    await this.prisma.exerciseLog.delete({ where: { id } });
    return { message: 'Exercise log deleted successfully' };
  }

  // --- WATER LOG METHODS ---

  async getWaterToday() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const log = await this.prisma.waterLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    // Default target goal is 8 glasses
    return log || { id: 0, userId: 1, glasses: 0, goal: 8 };
  }

  async logWaterGlass(glassesToAdd = 1) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const existingLog = await this.prisma.waterLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    if (existingLog) {
      return this.prisma.waterLog.update({
        where: { id: existingLog.id },
        data: { glasses: existingLog.glasses + glassesToAdd },
      });
    } else {
      return this.prisma.waterLog.create({
        data: {
          userId: 1,
          glasses: glassesToAdd,
        },
      });
    }
  }

  async getWaterHistory() {
    return this.prisma.waterLog.findMany({
      where: { userId: 1 },
      orderBy: { loggedAt: 'desc' },
      take: 14,
    });
  }

  // --- STEP LOG METHODS ---

  async getStepsToday() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const log = await this.prisma.stepLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    return log || { id: 0, userId: 1, steps: 0, distanceKm: 0, caloriesBurned: 0 };
  }

  async logSteps(dto: LogStepsDto) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const distanceKm = Math.round((dto.steps * 0.00075) * 100) / 100;
    const caloriesBurned = Math.round((dto.steps * 0.04) * 10) / 10;

    const existingLog = await this.prisma.stepLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    if (existingLog) {
      return this.prisma.stepLog.update({
        where: { id: existingLog.id },
        data: {
          steps: dto.steps,
          distanceKm,
          caloriesBurned,
        },
      });
    } else {
      return this.prisma.stepLog.create({
        data: {
          userId: 1,
          steps: dto.steps,
          distanceKm,
          caloriesBurned,
        },
      });
    }
  }

  async getWeeklySteps() {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return this.prisma.stepLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: sevenDaysAgo },
      },
      orderBy: { loggedAt: 'asc' },
    });
  }
}
