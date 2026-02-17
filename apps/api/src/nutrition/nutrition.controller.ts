import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Request,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { NutritionService } from './nutrition.service';
import { AddHydrationDto } from './dto/add-hydration.dto';
import { AiGenerateMealArtDto } from './dto/ai-generate-meal-art.dto';
import { AiSuggestComboDto } from './dto/ai-suggest-combo.dto';
import { CreateMealDto } from './dto/create-meal.dto';
import { UpdateMealDto } from './dto/update-meal.dto';

@Controller('nutrition')
@UseGuards(AuthGuard('jwt'))
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @Get('today')
  async getToday(@Request() req: any) {
    return this.nutritionService.getTodayNutrition(req.user.userId);
  }

  @Get('catalog')
  async getCatalog() {
    return this.nutritionService.getFoodCatalog();
  }

  @Post('ai/suggest-combo')
  async suggestCombo(@Body() body: AiSuggestComboDto) {
    return this.nutritionService.suggestComboWithAi(body);
  }

  @Post('ai/generate-meal-art')
  async generateMealArt(@Body() body: AiGenerateMealArtDto) {
    return this.nutritionService.generateMealArtWithAi(body);
  }

  @Post('meals/:mealId/consume')
  async consumeMeal(@Param('mealId') mealId: string, @Request() req: any) {
    return this.nutritionService.consumeMeal(req.user.userId, mealId);
  }

  @Post('meals')
  async createMeal(@Body() body: CreateMealDto, @Request() req: any) {
    return this.nutritionService.createMeal(req.user.userId, body);
  }

  @Patch('meals/:mealId')
  async updateMeal(
    @Param('mealId') mealId: string,
    @Body() body: UpdateMealDto,
    @Request() req: any,
  ) {
    return this.nutritionService.updateMeal(req.user.userId, mealId, body);
  }

  @Delete('meals/:mealId')
  async deleteMeal(@Param('mealId') mealId: string, @Request() req: any) {
    return this.nutritionService.deleteMeal(req.user.userId, mealId);
  }

  @Post('hydration/add')
  async addHydration(@Body() body: AddHydrationDto, @Request() req: any) {
    return this.nutritionService.addHydration(
      req.user.userId,
      body?.amount ?? 0.25,
    );
  }
}
