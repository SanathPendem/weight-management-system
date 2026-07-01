import { Controller, Get, Post, Put, Patch, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { WellnessService } from './wellness.service';
import { LogMeasurementDto, LogMoodDto } from './wellness.dto';

@Controller()
export class WellnessController {
  constructor(private readonly wellnessService: WellnessService) {}

  // Measurements
  @Get('measurements')
  async getMeasurementsHistory() {
    return this.wellnessService.getMeasurementsHistory();
  }

  @Get('measurements/latest')
  async getLatestMeasurement() {
    return this.wellnessService.getLatestMeasurement();
  }

  @Post('measurements')
  async addMeasurement(@Body() dto: LogMeasurementDto) {
    return this.wellnessService.addMeasurement(dto);
  }

  // Fasting
  @Get('fasting')
  async getActiveFastingLog() {
    return this.wellnessService.getActiveFastingLog();
  }

  @Post('fasting/start')
  async startFasting() {
    return this.wellnessService.startFasting();
  }

  @Put('fasting/stop')
  async stopFasting() {
    return this.wellnessService.stopFasting();
  }

  @Get('fasting/history')
  async getFastingHistory() {
    return this.wellnessService.getFastingHistory();
  }

  // Mood
  @Get('mood')
  async getMoodToday() {
    return this.wellnessService.getMoodToday();
  }

  @Post('mood')
  async logMood(@Body() dto: LogMoodDto) {
    return this.wellnessService.logMood(dto);
  }

  @Get('mood/history')
  async getMoodHistory() {
    return this.wellnessService.getMoodHistory();
  }

  // Achievements
  @Get('achievements')
  async getAchievements() {
    return this.wellnessService.getAchievements();
  }

  // Notifications
  @Get('notifications')
  async getNotifications() {
    return this.wellnessService.getNotifications();
  }

  @Patch('notifications/:id')
  async markAsRead(@Param('id', ParseIntPipe) id: number) {
    return this.wellnessService.markAsRead(id);
  }

  @Delete('notifications')
  async clearNotifications() {
    return this.wellnessService.clearNotifications();
  }
}
