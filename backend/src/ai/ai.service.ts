import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { TrackerService } from '../tracker/tracker.service';
import OpenAI from 'openai';
import { ChatDto } from './ai.dto';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor(
    private readonly prisma: PrismaService,
    private readonly trackerService: TrackerService,
  ) {
    // Initialise OpenAI client with key from environment
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'mock-key-for-fallback',
    });
  }

  /**
   * AI Chat Coach
   */
  async chatWithCoach(dto: ChatDto) {
    const user = await this.prisma.user.findUnique({ where: { id: 1 } });
    const profileSummary = user
      ? `User: ${user.name}, Age: ${user.age}, Height: ${user.height}cm, Weight: ${user.currentWeight}kg, Goal Weight: ${user.goalWeight}kg, Activity: ${user.activityLevel}, Diet: ${user.dietPreference}.`
      : '';

    try {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('No OpenAI API key configured');
      }

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a supportive weight management and wellness AI coach. Provide helpful, concise health tips and answers based on user inquiries. Keep your response under 150 words. Use this profile details: ${profileSummary}`,
          },
          { role: 'user', content: dto.message },
        ],
        max_tokens: 250,
      });

      return {
        reply: response.choices[0].message?.content || 'I could not generate a response.',
      };
    } catch (e) {
      console.warn('OpenAI Chat failed, falling back to mock reply:', e);
      return {
        reply: this.getMockChatReply(dto.message),
      };
    }
  }

  /**
   * Suggest meals based on remaining calories and preference
   */
  async suggestMeals() {
    const user = await this.prisma.user.findUnique({ where: { id: 1 } });
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    const summary = await this.trackerService.getCaloriesSummary();
    const remaining = summary.remainingCalories;
    const preference = user.dietPreference;

    try {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('No OpenAI API key configured');
      }

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a professional nutritionist. Recommend 3 delicious meal options (Breakfast, Lunch, Dinner) in JSON format. The recommendations must fit a daily budget of ${remaining} calories and align with the user's ${preference} diet. Keep descriptions brief. Respond with ONLY a raw JSON array matching this format: [{"mealType": "BREAKFAST", "name": "Meal Name", "calories": 300, "protein": 20, "carbs": 30, "fat": 10, "description": "Short desc"}]`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500,
      });

      const rawJson = response.choices[0].message?.content || '[]';
      const parsed = JSON.parse(rawJson);
      return parsed.meals || parsed.suggestions || parsed;
    } catch (e) {
      console.warn('OpenAI Meal suggestions failed, falling back to mock:', e);
      return this.getMockMeals(remaining, preference);
    }
  }

  /**
   * Suggest workouts based on goals and activity level
   */
  async suggestWorkouts() {
    const user = await this.prisma.user.findUnique({ where: { id: 1 } });
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    const isWeightLoss = user.goalWeight < user.currentWeight;
    const goalType = isWeightLoss ? 'Weight Loss' : 'Muscle Gain / Maintenance';
    const activity = user.activityLevel;

    try {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('No OpenAI API key configured');
      }

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a personal trainer. Recommend a daily workout program in JSON format for an activity level of "${activity}" and fitness goal of "${goalType}". Return ONLY a raw JSON array of 3 exercises, formatted exactly like: [{"name": "Exercise Name", "durationMinutes": 20, "intensity": "MEDIUM", "instructions": "Short tip", "caloriesBurned": 150}]`,
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 500,
      });

      const rawJson = response.choices[0].message?.content || '[]';
      const parsed = JSON.parse(rawJson);
      return parsed.workouts || parsed.exercises || parsed;
    } catch (e) {
      console.warn('OpenAI Workout suggestions failed, falling back to mock:', e);
      return this.getMockWorkouts(activity, isWeightLoss);
    }
  }

  // --- MOCK RESILIENCE FALLBACKS ---

  private getMockChatReply(msg: string): string {
    const lower = msg.toLowerCase();
    if (lower.includes('weight') || lower.includes('lose')) {
      return "To lose weight effectively, maintain a sustainable calorie deficit (around 300-500 calories below maintenance) and prioritize protein to preserve lean muscle. Consistency and daily tracking are key!";
    }
    if (lower.includes('water') || lower.includes('drink')) {
      return "Hydration is crucial for metabolism and appetite control. Aim for at least 8-10 glasses (about 2-2.5 liters) of water daily. Try drinking a glass right when you wake up and before each meal.";
    }
    if (lower.includes('exercise') || lower.includes('workout')) {
      return "For general fitness and fat loss, combine strength training (2-3 times/week) with cardiovascular activities like running, brisk walking, or cycling. The best workout is the one you enjoy and can stick to!";
    }
    return "Hello! I am your weight management assistant. Ask me questions about calories, exercise, hydration, or weight loss goals, and I'll give you healthy tips!";
  }

  private getMockMeals(remaining: number, preference: string) {
    const budget = remaining > 0 ? remaining : 1500;
    const split = {
      breakfast: Math.round(budget * 0.25),
      lunch: Math.round(budget * 0.40),
      dinner: Math.round(budget * 0.35),
    };

    if (preference === 'KETO') {
      return [
        { mealType: 'BREAKFAST', name: 'Scrambled Eggs with Avocado', calories: split.breakfast, protein: 18, carbs: 4, fat: 28, description: '3 large eggs scrambled in butter with half a sliced avocado.' },
        { mealType: 'LUNCH', name: 'Grilled Chicken & Bacon Salad', calories: split.lunch, protein: 42, carbs: 6, fat: 34, description: 'Chicken breast, bacon strips, mixed greens, and olive oil dressing.' },
        { mealType: 'DINNER', name: 'Baked Salmon with Buttered Broccoli', calories: split.dinner, protein: 36, carbs: 5, fat: 32, description: 'Fresh salmon fillet baked with herb butter and broccoli florets.' },
      ];
    }

    if (preference === 'LOW_CARB') {
      return [
        { mealType: 'BREAKFAST', name: 'Greek Yogurt & Almond Bowl', calories: split.breakfast, protein: 22, carbs: 12, fat: 14, description: 'Greek yogurt topped with a handful of raw almonds and fiber seeds.' },
        { mealType: 'LUNCH', name: 'Turkey Lettuce Wraps', calories: split.lunch, protein: 35, carbs: 10, fat: 12, description: 'Lean ground turkey seasoned with spices, wrapped in crisp romaine lettuce.' },
        { mealType: 'DINNER', name: 'Grilled Steak & Asparagus', calories: split.dinner, protein: 44, carbs: 8, fat: 24, description: 'Sirloin steak cooked to perfection with grilled asparagus spears.' },
      ];
    }

    // Default: BALANCED
    return [
      { mealType: 'BREAKFAST', name: 'Protein Oatmeal with Berries', calories: split.breakfast, protein: 20, carbs: 38, fat: 6, description: 'Oatmeal cooked with protein powder, topped with fresh blueberries.' },
      { mealType: 'LUNCH', name: 'Quinoa Chicken Salad Bowl', calories: split.lunch, protein: 38, carbs: 45, fat: 10, description: 'Grilled chicken breast with cooked quinoa, cucumber, and light dressing.' },
      { mealType: 'DINNER', name: 'Lean Beef Stir-Fry with Rice', calories: split.dinner, protein: 32, carbs: 50, fat: 9, description: 'Stir-fried lean beef strips with bell peppers, broccoli, and brown rice.' },
    ];
  }

  private getMockWorkouts(activity: string, isWeightLoss: boolean) {
    const intensity = activity === 'SEDENTARY' || activity === 'LIGHT' ? 'LOW' : 'MEDIUM';

    if (isWeightLoss) {
      return [
        { name: 'Cardio Walk / Jog', durationMinutes: 30, intensity, instructions: 'Brisk walk or slow jog. Keep a conversational pace.', caloriesBurned: 180 },
        { name: 'Bodyweight Circuits', durationMinutes: 15, intensity: 'MEDIUM', instructions: '3 rounds of squats, push-ups, and lunges. 10 reps each.', caloriesBurned: 120 },
        { name: 'Ab Core Session', durationMinutes: 10, intensity, instructions: 'Planks, crunches, and leg raises. Focus on core stability.', caloriesBurned: 70 },
      ];
    } else {
      return [
        { name: 'Strength Hypertrophy', durationMinutes: 45, intensity: 'HIGH', instructions: 'Focus on compound lifts (squats, bench press, deadlift). 3 sets of 8 reps.', caloriesBurned: 280 },
        { name: 'Yoga Core Flexibility', durationMinutes: 20, intensity: 'LOW', instructions: 'Vinyasa flow focusing on stretching and shoulder mobility.', caloriesBurned: 90 },
        { name: 'Moderate Cycling Recovery', durationMinutes: 15, intensity: 'LOW', instructions: 'Low resistance stationary bike ride to release muscle lactic acid.', caloriesBurned: 100 },
      ];
    }
  }
}
