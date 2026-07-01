import { Controller, Get, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';
import { ChatDto } from './ai.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chatWithCoach(@Body() dto: ChatDto) {
    return this.aiService.chatWithCoach(dto);
  }

  @Get('meal-suggest')
  async suggestMeals() {
    return this.aiService.suggestMeals();
  }

  @Get('workout-suggest')
  async suggestWorkouts() {
    return this.aiService.suggestWorkouts();
  }
}
