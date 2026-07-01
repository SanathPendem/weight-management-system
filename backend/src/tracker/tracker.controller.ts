import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { TrackerService } from './tracker.service';
import { CreateFoodItemDto, LogMealDto, LogExerciseDto, LogStepsDto } from './tracker.dto';

@Controller()
export class TrackerController {
  constructor(private readonly trackerService: TrackerService) {}

  @Get('calories')
  async getCaloriesSummary() {
    return this.trackerService.getCaloriesSummary();
  }

  @Get('food')
  async searchFood(@Query('q') q?: string) {
    return this.trackerService.searchFood(q || '');
  }

  @Get('food/barcode/:code')
  async getFoodByBarcode(@Param('code') code: string) {
    return this.trackerService.getFoodByBarcode(code);
  }

  @Post('food')
  async createCustomFood(@Body() dto: CreateFoodItemDto) {
    return this.trackerService.createCustomFood(dto);
  }

  @Get('meals')
  async getMealsToday() {
    return this.trackerService.getMealsToday();
  }

  @Post('meals')
  async logMeal(@Body() dto: LogMealDto) {
    return this.trackerService.logMeal(dto);
  }

  @Delete('meals/:id')
  async removeMeal(@Param('id', ParseIntPipe) id: number) {
    return this.trackerService.removeMeal(id);
  }

  @Get('exercise-types')
  async getExerciseTypes(@Query('category') category?: string) {
    return this.trackerService.getExerciseTypes(category);
  }

  @Get('exercise')
  async getExerciseLogsToday() {
    return this.trackerService.getExerciseLogsToday();
  }

  @Post('exercise')
  async logExercise(@Body() dto: LogExerciseDto) {
    return this.trackerService.logExercise(dto);
  }

  @Delete('exercise/:id')
  async removeExercise(@Param('id', ParseIntPipe) id: number) {
    return this.trackerService.removeExercise(id);
  }

  @Get('water')
  async getWaterToday() {
    return this.trackerService.getWaterToday();
  }

  @Post('water')
  async logWaterGlass(@Body('glasses') glasses?: number) {
    return this.trackerService.logWaterGlass(glasses !== undefined ? glasses : 1);
  }

  @Get('water/history')
  async getWaterHistory() {
    return this.trackerService.getWaterHistory();
  }

  @Get('steps')
  async getStepsToday() {
    return this.trackerService.getStepsToday();
  }

  @Post('steps')
  async logSteps(@Body() dto: LogStepsDto) {
    return this.trackerService.logSteps(dto);
  }

  @Get('steps/weekly')
  async getWeeklySteps() {
    return this.trackerService.getWeeklySteps();
  }
}
