import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { LogMeasurementDto, LogMoodDto } from './wellness.dto';

@Injectable()
export class WellnessService {
  constructor(private readonly prisma: PrismaService) {}

  // --- MEASUREMENT METHODS ---

  async getMeasurementsHistory() {
    return this.prisma.measurement.findMany({
      where: { userId: 1 },
      orderBy: { loggedAt: 'desc' },
    });
  }

  async getLatestMeasurement() {
    const latest = await this.prisma.measurement.findFirst({
      where: { userId: 1 },
      orderBy: { loggedAt: 'desc' },
    });
    return latest || null;
  }

  async addMeasurement(dto: LogMeasurementDto) {
    return this.prisma.measurement.create({
      data: {
        userId: 1,
        waist: dto.waist,
        chest: dto.chest,
        hips: dto.hips,
        bodyFat: dto.bodyFat,
      },
    });
  }

  // --- FASTING METHODS ---

  async getActiveFastingLog() {
    const log = await this.prisma.fastingLog.findFirst({
      where: { userId: 1, completed: false },
    });
    return log || null;
  }

  async startFasting() {
    const active = await this.getActiveFastingLog();
    if (active) {
      throw new BadRequestException('A fasting session is already active.');
    }

    return this.prisma.fastingLog.create({
      data: {
        userId: 1,
        startTime: new Date(),
        completed: false,
      },
    });
  }

  async stopFasting() {
    const active = await this.getActiveFastingLog();
    if (!active) {
      throw new BadRequestException('No active fasting session found.');
    }

    const endTime = new Date();
    const diffMs = endTime.getTime() - active.startTime.getTime();
    const durationHours = Math.round((diffMs / (1000 * 60 * 60)) * 10) / 10;

    return this.prisma.fastingLog.update({
      where: { id: active.id },
      data: {
        endTime,
        durationHours,
        completed: true,
      },
    });
  }

  async getFastingHistory() {
    return this.prisma.fastingLog.findMany({
      where: { userId: 1, completed: true },
      orderBy: { startTime: 'desc' },
      take: 10,
    });
  }

  // --- MOOD METHODS ---

  async getMoodToday() {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const log = await this.prisma.moodLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    return log || null;
  }

  async logMood(dto: LogMoodDto) {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const existing = await this.prisma.moodLog.findFirst({
      where: {
        userId: 1,
        loggedAt: { gte: todayStart, lte: todayEnd },
      },
    });

    if (existing) {
      return this.prisma.moodLog.update({
        where: { id: existing.id },
        data: {
          mood: dto.mood,
          stressLevel: dto.stressLevel,
          sleepHours: dto.sleepHours,
          note: dto.note,
        },
      });
    } else {
      return this.prisma.moodLog.create({
        data: {
          userId: 1,
          mood: dto.mood,
          stressLevel: dto.stressLevel,
          sleepHours: dto.sleepHours,
          note: dto.note,
        },
      });
    }
  }

  async getMoodHistory() {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    return this.prisma.moodLog.findMany({
      where: {
        userId: 1,
        loggedAt: { gte: sevenDaysAgo },
      },
      orderBy: { loggedAt: 'asc' },
    });
  }

  // --- ACHIEVEMENT METHODS ---

  async getAchievements() {
    const unlocked = await this.prisma.achievement.findMany({
      where: { userId: 1 },
      orderBy: { unlockedAt: 'desc' },
    });

    // Complete catalog of badges to show both locked and unlocked states on the UI!
    const catalog = [
      { badge: 'FIRST_LOG', title: 'Getting Started', description: 'Log your first weight entry.' },
      { badge: 'WEIGHT_STREAK_7', title: 'Consistency King', description: 'Log weight 7 days in a row.' },
      { badge: 'CALORIE_UNDER', title: 'Calorie Controller', description: 'Stay under your calorie goal for the day.' },
      { badge: 'WATER_GOAL_3', title: 'Hydration Hero', description: 'Reach your water intake goal 3 days in a row.' },
      { badge: 'STREAK_10K_STEPS', title: 'Road Runner', description: 'Exceed 10,000 steps in a single day.' },
      { badge: 'FASTING_16', title: 'Fasting Champion', description: 'Complete a fast of 16 hours or longer.' },
    ];

    const unlockedBadges = unlocked.map((u) => u.badge);

    return catalog.map((c) => {
      const isUnlocked = unlockedBadges.includes(c.badge);
      const unlockData = unlocked.find((u) => u.badge === c.badge);
      return {
        ...c,
        unlocked: isUnlocked,
        unlockedAt: unlockData ? unlockData.unlockedAt : null,
      };
    });
  }

  // --- NOTIFICATION METHODS ---

  async getNotifications() {
    return this.prisma.notification.findMany({
      where: { userId: 1 },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
  }

  async markAsRead(id: number) {
    const notif = await this.prisma.notification.findFirst({
      where: { id, userId: 1 },
    });

    if (!notif) {
      throw new NotFoundException(`Notification with ID ${id} not found.`);
    }

    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async clearNotifications() {
    await this.prisma.notification.deleteMany({
      where: { userId: 1 },
    });
    return { message: 'All notifications cleared' };
  }
}
