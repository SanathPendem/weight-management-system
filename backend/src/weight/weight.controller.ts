import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe } from '@nestjs/common';
import { WeightService } from './weight.service';
import { CreateWeightLogDto, CreateGoalDto, UpdateGoalDto } from './weight.dto';

@Controller()
export class WeightController {
  constructor(private readonly weightService: WeightService) {}

  @Get('weight')
  async getWeightLogs() {
    return this.weightService.getWeightLogs();
  }

  @Post('weight')
  async addWeightLog(@Body() dto: CreateWeightLogDto) {
    return this.weightService.addWeightLog(dto);
  }

  @Delete('weight/:id')
  async deleteWeightLog(@Param('id', ParseIntPipe) id: number) {
    return this.weightService.deleteWeightLog(id);
  }

  @Get('weight/stats')
  async getWeightStats() {
    return this.weightService.getWeightStats();
  }

  @Get('goals')
  async getActiveGoal() {
    return this.weightService.getActiveGoal();
  }

  @Post('goals')
  async createGoal(@Body() dto: CreateGoalDto) {
    return this.weightService.createGoal(dto);
  }

  @Put('goals/:id')
  async updateGoal(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateGoalDto) {
    return this.weightService.updateGoal(id, dto);
  }

  @Get('goals/progress')
  async getGoalProgress() {
    return this.weightService.getGoalProgress();
  }
}
