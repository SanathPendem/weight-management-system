import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { UpdateProfileDto } from './profile.dto';

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Fetches the single active user profile (id = 1)
   */
  async getProfile() {
    const user = await this.prisma.user.findUnique({
      where: { id: 1 },
      select: {
        id: true,
        name: true,
        age: true,
        gender: true,
        height: true,
        currentWeight: true,
        goalWeight: true,
        activityLevel: true,
        dietPreference: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    return user;
  }

  /**
   * Updates the profile settings (id = 1)
   * If currentWeight changes, creates an entry in WeightLog
   */
  async updateProfile(dto: UpdateProfileDto) {
    const existing = await this.getProfile();

    const updated = await this.prisma.user.update({
      where: { id: 1 },
      data: {
        name: dto.name,
        age: dto.age,
        gender: dto.gender,
        height: dto.height,
        currentWeight: dto.currentWeight,
        goalWeight: dto.goalWeight,
        activityLevel: dto.activityLevel,
        dietPreference: dto.dietPreference,
      },
    });

    // If current weight changed, write a weight log for history
    if (dto.currentWeight && dto.currentWeight !== existing.currentWeight) {
      await this.prisma.weightLog.create({
        data: {
          userId: 1,
          weight: dto.currentWeight,
          note: 'Updated via profile settings',
        },
      });
    }

    return updated;
  }

  /**
   * Dynamically calculates BMI, categories, and healthy weight ranges
   */
  async calculateBmi() {
    const profile = await this.getProfile();
    const heightM = profile.height / 100;
    const bmi = profile.currentWeight / (heightM * heightM);

    let category = 'HEALTHY';
    let description = 'You have a healthy body weight.';

    if (bmi < 18.5) {
      category = 'UNDERWEIGHT';
      description = 'You are underweight. Focus on nutrient-rich calories.';
    } else if (bmi >= 25.0 && bmi < 29.9) {
      category = 'OVERWEIGHT';
      description = 'You are overweight. Try to incorporate regular physical exercise.';
    } else if (bmi >= 30.0) {
      category = 'OBESE';
      description = 'You are in the obese category. Consider speaking with a dietitian.';
    }

    const minHealthyWeight = 18.5 * (heightM * heightM);
    const maxHealthyWeight = 24.9 * (heightM * heightM);

    return {
      bmi: Math.round(bmi * 10) / 10,
      category,
      description,
      healthyRange: {
        minWeight: Math.round(minHealthyWeight * 10) / 10,
        maxWeight: Math.round(maxHealthyWeight * 10) / 10,
        unit: 'kg',
      },
    };
  }
}
