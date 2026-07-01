import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { GenerateReportDto } from './reports.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getReports(type: string) {
    return this.prisma.report.findMany({
      where: { userId: 1, type },
      orderBy: { createdAt: 'desc' },
    });
  }

  async generateReport(dto: GenerateReportDto) {
    const from = new Date(dto.fromDate);
    const to = new Date(dto.toDate);

    // 1. Gather all logs in the period
    const weightLogs = await this.prisma.weightLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
      orderBy: { loggedAt: 'asc' },
    });

    const stepLogs = await this.prisma.stepLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
    });

    const waterLogs = await this.prisma.waterLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
    });

    const mealLogs = await this.prisma.mealLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
    });

    const exerciseLogs = await this.prisma.exerciseLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
    });

    const moodLogs = await this.prisma.moodLog.findMany({
      where: { userId: 1, loggedAt: { gte: from, lte: to } },
    });

    // 2. Perform aggregations
    // Weight
    let startingWeight = 0;
    let endingWeight = 0;
    let weightChange = 0;
    if (weightLogs.length > 0) {
      startingWeight = weightLogs[0].weight;
      endingWeight = weightLogs[weightLogs.length - 1].weight;
      weightChange = endingWeight - startingWeight;
    }

    // Steps
    const totalSteps = stepLogs.reduce((acc, l) => acc + l.steps, 0);
    const avgSteps = stepLogs.length > 0 ? totalSteps / stepLogs.length : 0;

    // Water
    const totalWater = waterLogs.reduce((acc, l) => acc + l.glasses, 0);
    const avgWater = waterLogs.length > 0 ? totalWater / waterLogs.length : 0;

    // Nutrition
    const totalCaloriesConsumed = mealLogs.reduce((acc, l) => acc + l.calories, 0);
    const avgCaloriesConsumed = mealLogs.length > 0 ? totalCaloriesConsumed / mealLogs.length : 0;

    // Exercise
    const exerciseCaloriesBurned = exerciseLogs.reduce((acc, l) => acc + l.caloriesBurned, 0);
    const stepCaloriesBurned = stepLogs.reduce((acc, l) => acc + l.caloriesBurned, 0);
    const totalCaloriesBurned = Math.round(exerciseCaloriesBurned + stepCaloriesBurned);

    // Wellness (Mood + Sleep)
    const totalMood = moodLogs.reduce((acc, l) => acc + l.mood, 0);
    const avgMood = moodLogs.length > 0 ? totalMood / moodLogs.length : 0;
    const totalSleep = moodLogs.reduce((acc, l) => acc + l.sleepHours, 0);
    const avgSleep = moodLogs.length > 0 ? totalSleep / moodLogs.length : 0;

    const reportData = {
      startingWeight,
      endingWeight,
      weightChange: Math.round(weightChange * 10) / 10,
      totalSteps,
      averageSteps: Math.round(avgSteps),
      totalWaterGlasses: totalWater,
      averageWaterGlasses: Math.round(avgWater * 10) / 10,
      totalCaloriesConsumed,
      averageCaloriesConsumed: Math.round(avgCaloriesConsumed),
      totalCaloriesBurned,
      averageMood: Math.round(avgMood * 10) / 10,
      averageSleepHours: Math.round(avgSleep * 10) / 10,
      logCount: {
        weight: weightLogs.length,
        steps: stepLogs.length,
        water: waterLogs.length,
        meals: mealLogs.length,
        exercise: exerciseLogs.length,
        mood: moodLogs.length,
      },
    };

    return this.prisma.report.create({
      data: {
        userId: 1,
        type: dto.type,
        fromDate: from,
        toDate: to,
        data: reportData,
      },
    });
  }

  // --- ADMIN/ANALYTICS METHODS ---

  async getAdminAnalytics() {
    // 1. Count logs in each table
    const weightCount = await this.prisma.weightLog.count({ where: { userId: 1 } });
    const mealCount = await this.prisma.mealLog.count({ where: { userId: 1 } });
    const exerciseCount = await this.prisma.exerciseLog.count({ where: { userId: 1 } });
    const waterCount = await this.prisma.waterLog.count({ where: { userId: 1 } });
    const stepCount = await this.prisma.stepLog.count({ where: { userId: 1 } });
    const moodCount = await this.prisma.moodLog.count({ where: { userId: 1 } });

    const totalLogs = weightCount + mealCount + exerciseCount + waterCount + stepCount + moodCount;

    // 2. Average weight loss
    const logs = await this.prisma.weightLog.findMany({
      where: { userId: 1 },
      orderBy: { loggedAt: 'asc' },
    });

    let avgWeightLoss = 0;
    if (logs.length > 1) {
      avgWeightLoss = logs[0].weight - logs[logs.length - 1].weight;
    }

    // 3. Count unique active days in past 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Fetch dates from all logs
    const weightDates = await this.prisma.weightLog.findMany({
      where: { userId: 1, loggedAt: { gte: thirtyDaysAgo } },
      select: { loggedAt: true },
    });
    const mealDates = await this.prisma.mealLog.findMany({
      where: { userId: 1, loggedAt: { gte: thirtyDaysAgo } },
      select: { loggedAt: true },
    });
    const stepDates = await this.prisma.stepLog.findMany({
      where: { userId: 1, loggedAt: { gte: thirtyDaysAgo } },
      select: { loggedAt: true },
    });

    const activeDaysSet = new Set<string>();
    const addDate = (d: Date) => activeDaysSet.add(d.toISOString().split('T')[0]);

    weightDates.forEach((l) => addDate(l.loggedAt));
    mealDates.forEach((l) => addDate(l.loggedAt));
    stepDates.forEach((l) => addDate(l.loggedAt));

    return {
      totalLogs,
      avgWeightLoss: Math.max(0, Math.round(avgWeightLoss * 10) / 10),
      activeDays: activeDaysSet.size,
      breakdown: {
        weight: weightCount,
        meals: mealCount,
        exercise: exerciseCount,
        water: waterCount,
        steps: stepCount,
        mood: moodCount,
      },
    };
  }
}
