import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateWeightLogDto, CreateGoalDto, UpdateGoalDto } from './weight.dto';

@Injectable()
export class WeightService {
  constructor(private readonly prisma: PrismaService) {}

  // --- WEIGHT LOG METHODS ---

  async getWeightLogs() {
    return this.prisma.weightLog.findMany({
      where: { userId: 1 },
      orderBy: { loggedAt: 'desc' },
    });
  }

  async addWeightLog(dto: CreateWeightLogDto) {
    const log = await this.prisma.weightLog.create({
      data: {
        userId: 1,
        weight: dto.weight,
        note: dto.note,
        loggedAt: dto.loggedAt ? new Date(dto.loggedAt) : new Date(),
      },
    });

    // Update user profile current weight
    await this.prisma.user.update({
      where: { id: 1 },
      data: { currentWeight: dto.weight },
    });

    // Check achievements or send reminders (trigger logic could go here)
    return log;
  }

  async deleteWeightLog(id: number) {
    const log = await this.prisma.weightLog.findFirst({
      where: { id, userId: 1 },
    });

    if (!log) {
      throw new NotFoundException(`Weight log with ID ${id} not found.`);
    }

    await this.prisma.weightLog.delete({
      where: { id },
    });

    // Reset user currentWeight to the latest log, if any
    const latest = await this.prisma.weightLog.findFirst({
      where: { userId: 1 },
      orderBy: { loggedAt: 'desc' },
    });

    if (latest) {
      await this.prisma.user.update({
        where: { id: 1 },
        data: { currentWeight: latest.weight },
      });
    }

    return { message: 'Weight log deleted successfully' };
  }

  async getWeightStats() {
    const logs = await this.prisma.weightLog.findMany({
      where: { userId: 1 },
      orderBy: { loggedAt: 'asc' },
    });

    if (logs.length === 0) {
      return {
        average: 0,
        min: 0,
        max: 0,
        trend: 0,
        startingWeight: 0,
        currentWeight: 0,
        totalLoss: 0,
      };
    }

    const weights = logs.map((l) => l.weight);
    const sum = weights.reduce((a, b) => a + b, 0);
    const average = sum / weights.length;
    const min = Math.min(...weights);
    const max = Math.max(...weights);

    const startingWeight = logs[0].weight;
    const currentWeight = logs[logs.length - 1].weight;
    const totalLoss = startingWeight - currentWeight;

    return {
      average: Math.round(average * 10) / 10,
      min,
      max,
      startingWeight,
      currentWeight,
      totalLoss: Math.round(totalLoss * 10) / 10,
      trend: totalLoss > 0 ? 'DOWN' : totalLoss < 0 ? 'UP' : 'STABLE',
    };
  }

  // --- GOAL METHODS ---

  async getActiveGoal() {
    const goal = await this.prisma.goal.findFirst({
      where: { userId: 1, isActive: true },
    });
    return goal;
  }

  async createGoal(dto: CreateGoalDto) {
    // Set all existing goals to inactive
    await this.prisma.goal.updateMany({
      where: { userId: 1, isActive: true },
      data: { isActive: false },
    });

    return this.prisma.goal.create({
      data: {
        userId: 1,
        targetWeight: dto.targetWeight,
        targetDate: new Date(dto.targetDate),
        weeklyTarget: dto.weeklyTarget,
        isActive: true,
      },
    });
  }

  async updateGoal(id: number, dto: UpdateGoalDto) {
    const goal = await this.prisma.goal.findFirst({
      where: { id, userId: 1 },
    });

    if (!goal) {
      throw new NotFoundException(`Goal with ID ${id} not found.`);
    }

    return this.prisma.goal.update({
      where: { id },
      data: {
        targetWeight: dto.targetWeight,
        targetDate: dto.targetDate ? new Date(dto.targetDate) : undefined,
        weeklyTarget: dto.weeklyTarget,
        isActive: dto.isActive,
      },
    });
  }

  async getGoalProgress() {
    const goal = await this.getActiveGoal();
    if (!goal) {
      return null;
    }

    const user = await this.prisma.user.findUnique({
      where: { id: 1 },
    });

    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    // Starting weight is the oldest log within this goal's lifecycle or user profile starting state
    const earliestLog = await this.prisma.weightLog.findFirst({
      where: { userId: 1 },
      orderBy: { loggedAt: 'asc' },
    });

    const startingWeight = earliestLog ? earliestLog.weight : user.currentWeight;
    const currentWeight = user.currentWeight;
    const targetWeight = goal.targetWeight;

    const totalWeightToLose = startingWeight - targetWeight;
    const weightLostSoFar = startingWeight - currentWeight;

    // Remaining weight to lose
    const remainingToLose = currentWeight - targetWeight;

    // Progress percentage
    let percentage = 0;
    if (totalWeightToLose > 0) {
      percentage = (weightLostSoFar / totalWeightToLose) * 100;
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;
    } else if (totalWeightToLose === 0) {
      percentage = currentWeight === targetWeight ? 100 : 0;
    } else {
      // If goal is to gain weight
      const totalWeightToGain = targetWeight - startingWeight;
      const weightGainedSoFar = currentWeight - startingWeight;
      percentage = (weightGainedSoFar / totalWeightToGain) * 100;
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;
    }

    const targetDate = new Date(goal.targetDate);
    const now = new Date();
    const timeDiff = targetDate.getTime() - now.getTime();
    const remainingDays = Math.max(0, Math.ceil(timeDiff / (1000 * 60 * 60 * 24)));

    return {
      goalId: goal.id,
      startingWeight,
      currentWeight,
      targetWeight,
      weeklyTarget: goal.weeklyTarget,
      totalToLose: Math.round(totalWeightToLose * 10) / 10,
      lostSoFar: Math.round(weightLostSoFar * 10) / 10,
      remainingToLose: Math.round(remainingToLose * 10) / 10,
      progressPercentage: Math.round(percentage * 10) / 10,
      remainingDays,
      targetDate: goal.targetDate,
    };
  }
}
