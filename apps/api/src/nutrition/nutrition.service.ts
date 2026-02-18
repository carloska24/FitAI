import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type SessionKey = 'Cafe' | 'Almoco' | 'Janta' | 'Lanche';
type SessionMeal = {
  id: string;
  name: string;
  items: string[];
  imageUrl?: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
  consumed: boolean;
};
type MealOverride = {
  name?: string;
  items?: string[];
  imageUrl?: string;
  kcal?: number;
  protein?: number;
  carbs?: number;
  fats?: number;
};
type FoodCatalogItem = {
  id: string;
  name: string;
  category: string;
  imageUrl?: string;
  per100g: { kcal: number; protein: number; carbs: number; fats: number };
};
type CheckInState = {
  consumedMealIds: string[];
  hydrationCurrent: number;
  customMealsBySession: Record<SessionKey, SessionMeal[]>;
  deletedMealIds: string[];
  mealOverrides: Record<string, MealOverride>;
};

@Injectable()
export class NutritionService {
  private readonly foodCatalog: Record<SessionKey, FoodCatalogItem[]> = {
    Cafe: [
      {
        id: 'oats',
        name: 'Aveia em flocos',
        category: 'Base',
        per100g: { kcal: 389, protein: 17, carbs: 66, fats: 7 },
      },
      {
        id: 'banana',
        name: 'Banana',
        category: 'Fruta',
        per100g: { kcal: 89, protein: 1, carbs: 23, fats: 0 },
      },
      {
        id: 'egg',
        name: 'Ovo inteiro',
        category: 'Proteina',
        per100g: { kcal: 143, protein: 13, carbs: 1, fats: 10 },
      },
      {
        id: 'milk',
        name: 'Leite desnatado',
        category: 'Bebida',
        per100g: { kcal: 34, protein: 3.4, carbs: 5, fats: 0.1 },
      },
      {
        id: 'yogurt',
        name: 'Iogurte natural',
        category: 'Laticinio',
        per100g: { kcal: 61, protein: 3.5, carbs: 4.7, fats: 3.3 },
      },
      {
        id: 'papaya',
        name: 'Mamao',
        category: 'Fruta',
        per100g: { kcal: 43, protein: 0.5, carbs: 11, fats: 0.3 },
      },
      {
        id: 'granola',
        name: 'Granola sem acucar',
        category: 'Base',
        per100g: { kcal: 471, protein: 10, carbs: 64, fats: 20 },
      },
      {
        id: 'chia',
        name: 'Semente de chia',
        category: 'Base',
        per100g: { kcal: 486, protein: 17, carbs: 42, fats: 31 },
      },
      {
        id: 'whey',
        name: 'Whey protein',
        category: 'Proteina',
        per100g: { kcal: 400, protein: 80, carbs: 8, fats: 6 },
      },
      {
        id: 'strawberry',
        name: 'Morango',
        category: 'Fruta',
        per100g: { kcal: 32, protein: 0.7, carbs: 8, fats: 0.3 },
      },
    ],
    Almoco: [
      {
        id: 'rice',
        name: 'Arroz cozido',
        category: 'Carbo',
        per100g: { kcal: 130, protein: 2.7, carbs: 28, fats: 0.3 },
      },
      {
        id: 'beans',
        name: 'Feijao cozido',
        category: 'Leguminosa',
        per100g: { kcal: 76, protein: 4.8, carbs: 14, fats: 0.5 },
      },
      {
        id: 'chicken',
        name: 'Frango grelhado',
        category: 'Proteina',
        per100g: { kcal: 165, protein: 31, carbs: 0, fats: 3.6 },
      },
      {
        id: 'beef',
        name: 'Patinho moido',
        category: 'Proteina',
        per100g: { kcal: 217, protein: 26, carbs: 0, fats: 12 },
      },
      {
        id: 'salad',
        name: 'Salada verde',
        category: 'Vegetal',
        per100g: { kcal: 20, protein: 1.5, carbs: 3, fats: 0.2 },
      },
      {
        id: 'potato',
        name: 'Batata inglesa',
        category: 'Carbo',
        per100g: { kcal: 87, protein: 1.9, carbs: 20, fats: 0.1 },
      },
      {
        id: 'broccoli',
        name: 'Brocolis',
        category: 'Vegetal',
        per100g: { kcal: 34, protein: 2.8, carbs: 7, fats: 0.4 },
      },
      {
        id: 'carrot',
        name: 'Cenoura cozida',
        category: 'Vegetal',
        per100g: { kcal: 35, protein: 0.8, carbs: 8, fats: 0.2 },
      },
      {
        id: 'olive-oil',
        name: 'Azeite de oliva',
        category: 'Gordura',
        per100g: { kcal: 884, protein: 0, carbs: 0, fats: 100 },
      },
      {
        id: 'fish',
        name: 'Tilapia grelhada',
        category: 'Proteina',
        per100g: { kcal: 129, protein: 26, carbs: 0, fats: 2.7 },
      },
    ],
    Janta: [
      {
        id: 'sweet-potato',
        name: 'Batata doce',
        category: 'Carbo',
        per100g: { kcal: 86, protein: 1.6, carbs: 20, fats: 0.1 },
      },
      {
        id: 'omelet',
        name: 'Omelete de claras',
        category: 'Proteina',
        per100g: { kcal: 52, protein: 11, carbs: 1, fats: 0.2 },
      },
      {
        id: 'pumpkin',
        name: 'Abobora cozida',
        category: 'Carbo',
        per100g: { kcal: 26, protein: 1, carbs: 7, fats: 0.1 },
      },
      {
        id: 'zucchini',
        name: 'Abobrinha',
        category: 'Vegetal',
        per100g: { kcal: 17, protein: 1.2, carbs: 3.1, fats: 0.3 },
      },
      {
        id: 'salmon',
        name: 'Salmao grelhado',
        category: 'Proteina',
        per100g: { kcal: 208, protein: 20, carbs: 0, fats: 13 },
      },
      {
        id: 'brown-rice',
        name: 'Arroz integral',
        category: 'Carbo',
        per100g: { kcal: 123, protein: 2.7, carbs: 26, fats: 1 },
      },
      {
        id: 'lentils',
        name: 'Lentilha cozida',
        category: 'Leguminosa',
        per100g: { kcal: 116, protein: 9, carbs: 20, fats: 0.4 },
      },
      {
        id: 'spinach',
        name: 'Espinafre',
        category: 'Vegetal',
        per100g: { kcal: 23, protein: 2.9, carbs: 3.6, fats: 0.4 },
      },
      {
        id: 'cottage',
        name: 'Queijo cottage',
        category: 'Laticinio',
        per100g: { kcal: 98, protein: 11, carbs: 3.4, fats: 4.3 },
      },
      {
        id: 'avocado',
        name: 'Abacate',
        category: 'Gordura',
        per100g: { kcal: 160, protein: 2, carbs: 9, fats: 15 },
      },
    ],
    Lanche: [
      {
        id: 'apple',
        name: 'Maca',
        category: 'Fruta',
        per100g: { kcal: 52, protein: 0.3, carbs: 14, fats: 0.2 },
      },
      {
        id: 'bread',
        name: 'Pao integral',
        category: 'Carbo',
        per100g: { kcal: 247, protein: 13, carbs: 41, fats: 4.2 },
      },
      {
        id: 'peanut-butter',
        name: 'Pasta de amendoim',
        category: 'Gordura',
        per100g: { kcal: 588, protein: 25, carbs: 20, fats: 50 },
      },
      {
        id: 'greek-yogurt',
        name: 'Iogurte grego zero',
        category: 'Laticinio',
        per100g: { kcal: 59, protein: 10, carbs: 3.6, fats: 0.4 },
      },
      {
        id: 'cashew',
        name: 'Castanha de caju',
        category: 'Gordura',
        per100g: { kcal: 553, protein: 18, carbs: 30, fats: 44 },
      },
      {
        id: 'orange',
        name: 'Laranja',
        category: 'Fruta',
        per100g: { kcal: 47, protein: 0.9, carbs: 12, fats: 0.1 },
      },
      {
        id: 'tuna',
        name: 'Atum em agua',
        category: 'Proteina',
        per100g: { kcal: 116, protein: 26, carbs: 0, fats: 1 },
      },
      {
        id: 'ricotta',
        name: 'Ricota',
        category: 'Laticinio',
        per100g: { kcal: 174, protein: 11, carbs: 3, fats: 13 },
      },
      {
        id: 'corn-cake',
        name: 'Bolacha de arroz',
        category: 'Carbo',
        per100g: { kcal: 387, protein: 8, carbs: 81, fats: 3 },
      },
      {
        id: 'grape',
        name: 'Uva',
        category: 'Fruta',
        per100g: { kcal: 67, protein: 0.6, carbs: 17, fats: 0.4 },
      },
    ],
  };

  private readonly foodImageById: Record<string, string> = {
    oats:
      'https://images.unsplash.com/photo-1515543904379-3d757afe72e2?auto=format&fit=crop&w=600&q=80',
    banana:
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',
    whey:
      'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?auto=format&fit=crop&w=600&q=80',
    yogurt:
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80',
    rice:
      'https://images.unsplash.com/photo-1516685018646-549d52f31b36?auto=format&fit=crop&w=600&q=80',
    beans:
      'https://images.unsplash.com/photo-1515543904379-3d757afe72e2?auto=format&fit=crop&w=600&q=80',
    chicken:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80',
    'sweet-potato':
      'https://images.unsplash.com/photo-1603048719539-9ecb3e3648b2?auto=format&fit=crop&w=600&q=80',
    apple:
      'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=600&q=80',
  };

  constructor(private prisma: PrismaService) {}

  async getTodayNutrition(userId: string) {
    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);
    const consumedMeals = new Set(state.consumedMealIds);
    const deletedMealIds = new Set(state.deletedMealIds);

    const diet = await this.prisma.diet.findFirst({
      where: { isActive: true, userId },
      orderBy: { createdAt: 'desc' },
      include: { meals: { include: { items: true } } },
    });

    const grouped: Record<SessionKey, SessionMeal[]> = {
      Cafe: [],
      Almoco: [],
      Janta: [],
      Lanche: [],
    };

    if (!diet) {
      const fallback = this.getFallbackSessions();
      (Object.keys(fallback) as SessionKey[]).forEach((session) => {
        grouped[session] = fallback[session].map((meal) => {
          const override = state.mealOverrides[meal.id];
          return {
            ...meal,
            name: override?.name ?? meal.name,
            items: override?.items ?? meal.items,
            imageUrl: override?.imageUrl ?? meal.imageUrl,
            kcal: override?.kcal ?? meal.kcal,
            protein: override?.protein ?? meal.protein,
            carbs: override?.carbs ?? meal.carbs,
            fats: override?.fats ?? meal.fats,
            consumed: consumedMeals.has(meal.id),
          };
        });
      });
    } else {
      for (const meal of diet.meals) {
        const macros = meal.items.reduce(
          (acc, item) => {
            acc.kcal += item.calories ?? 0;
            acc.protein += item.protein ?? 0;
            acc.carbs += item.carbs ?? 0;
            acc.fats += item.fat ?? 0;
            return acc;
          },
          { kcal: 0, protein: 0, carbs: 0, fats: 0 },
        );

        const sessionKey = this.mapMealSession(meal.name);
        const override = state.mealOverrides[meal.id];
        grouped[sessionKey].push({
          id: meal.id,
          name: override?.name ?? meal.name,
          items:
            override?.items ??
            meal.items.map((item) =>
              item.quantity ? `${item.name} (${item.quantity})` : item.name,
            ),
          imageUrl:
            override?.imageUrl ??
            this.getFoodImageUrl(
              meal.items[0]?.name?.toLowerCase().replace(/\s+/g, '-') ?? meal.id,
              meal.items[0]?.name ?? meal.name,
            ),
          kcal: override?.kcal ?? macros.kcal,
          protein: override?.protein ?? macros.protein,
          carbs: override?.carbs ?? macros.carbs,
          fats: override?.fats ?? macros.fats,
          consumed: consumedMeals.has(meal.id),
        });
      }
    }

    (Object.keys(grouped) as SessionKey[]).forEach((session) => {
      grouped[session] = grouped[session].filter(
        (meal) => !deletedMealIds.has(meal.id),
      );
    });

    (Object.keys(state.customMealsBySession) as SessionKey[]).forEach(
      (session) => {
        const customMeals = state.customMealsBySession[session]
          .filter((meal) => !deletedMealIds.has(meal.id))
          .map((meal) => ({ ...meal, consumed: consumedMeals.has(meal.id) }));
        grouped[session] = [...customMeals, ...grouped[session]];
      },
    );

    const summaryTargets = diet
      ? {
          calories: diet.calories,
          protein: diet.protein,
          carbs: diet.carbs,
          fats: diet.fat,
        }
      : { calories: 2200, protein: 180, carbs: 220, fats: 70 };

    return {
      summary: this.buildSummary(
        grouped,
        summaryTargets,
        state.hydrationCurrent,
      ),
      sessions: grouped,
    };
  }

  getFoodCatalog() {
    const keys: SessionKey[] = ['Cafe', 'Almoco', 'Janta', 'Lanche'];
    return keys.reduce(
      (acc, session) => {
        acc[session] = this.foodCatalog[session].map((food) => ({
          ...food,
          imageUrl: this.getFoodImageUrl(food.id, food.name),
        }));
        return acc;
      },
      {} as Record<SessionKey, FoodCatalogItem[]>,
    );
  }

  async suggestComboWithAi(input: { session: SessionKey; prompt: string }) {
    this.validateSession(input.session);
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
    if (!geminiApiKey) {
      return this.buildHeuristicCombo(input.session, input.prompt);
    }

    const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
    const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS ?? 12000);
    const foods = this.foodCatalog[input.session];
    const catalogText = foods
      .map((food) => `${food.id} | ${food.name} | ${food.per100g.kcal}kcal/100g`)
      .join('\n');

    const prompt = [
      'Você é um nutricionista esportivo.',
      `Sessao alvo: ${input.session}.`,
      'Responda SOMENTE em JSON válido com o formato:',
      '{"name":"Nome do prato","ingredients":[{"foodId":"id_do_catalogo","grams":100}]}',
      'Use APENAS foodId existentes no catálogo abaixo.',
      `Pedido do usuario: ${input.prompt}`,
      'Catalogo:',
      catalogText,
    ].join('\n');

    const text = await this.requestGeminiJson({
      apiKey: geminiApiKey,
      model,
      prompt,
      temperature: 0.2,
      timeoutMs,
    });
    if (!text) {
      return this.buildHeuristicCombo(input.session, input.prompt);
    }

    let parsed: {
      name?: string;
      ingredients?: Array<{ foodId?: string; grams?: number }>;
    };
    try {
      parsed = JSON.parse(text);
    } catch {
      return this.buildHeuristicCombo(input.session, input.prompt);
    }

    const ingredients = (parsed.ingredients ?? [])
      .map((item) => {
        const food = foods.find((f) => f.id === item.foodId);
        if (!food) return null;
        const grams = Number.isFinite(item.grams) ? Math.round(item.grams ?? 0) : 0;
        const safeGrams = Math.max(10, Math.min(600, grams));
        return {
          foodId: food.id,
          name: food.name,
          imageUrl: this.getFoodImageUrl(food.id, food.name),
          grams: safeGrams,
          kcal: Math.round((food.per100g.kcal * safeGrams) / 100),
          protein: Math.round((food.per100g.protein * safeGrams) / 100),
          carbs: Math.round((food.per100g.carbs * safeGrams) / 100),
          fats: Math.round((food.per100g.fats * safeGrams) / 100),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .slice(0, 10);

    if (!ingredients.length) {
      return this.buildHeuristicCombo(input.session, input.prompt);
    }

    const totals = ingredients.reduce(
      (acc, item) => {
        acc.kcal += item.kcal;
        acc.protein += item.protein;
        acc.carbs += item.carbs;
        acc.fats += item.fats;
        return acc;
      },
      { kcal: 0, protein: 0, carbs: 0, fats: 0 },
    );

    const mealName = parsed.name?.trim() || `Combo IA ${input.session}`;
    const mealImageUrl = await this.generateMealArtDataUri({
      session: input.session,
      name: mealName,
      items: ingredients.map((item) => `${item.name} (${item.grams}g)`),
    });

    return {
      name: mealName,
      ingredients,
      totals,
      mealImageUrl,
    };
  }

  async generateMealArtWithAi(input: {
    session: SessionKey;
    name: string;
    items?: string[];
  }) {
    this.validateSession(input.session);
    const imageUrl = await this.generateMealArtDataUri({
      session: input.session,
      name: input.name,
      items: input.items ?? [],
    });
    return { imageUrl };
  }

  async createMeal(
    userId: string,
    input: {
      session: SessionKey;
      name: string;
      items: string[];
      imageUrl?: string;
      kcal: number;
      protein: number;
      carbs: number;
      fats: number;
    },
  ) {
    this.validateSession(input.session);
    this.validateMealInput(input);

    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);
    const meal: SessionMeal = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: input.name.trim(),
      items: this.normalizeItems(input.items),
      imageUrl: input.imageUrl?.trim() || undefined,
      kcal: Math.round(input.kcal),
      protein: Math.round(input.protein),
      carbs: Math.round(input.carbs),
      fats: Math.round(input.fats),
      consumed: false,
    };
    state.customMealsBySession[input.session] = [
      meal,
      ...state.customMealsBySession[input.session],
    ];

    await this.prisma.checkIn.update({
      where: { id: checkIn.id },
      data: { notes: JSON.stringify(state) },
    });

    return { ok: true, meal };
  }

  async updateMeal(
    userId: string,
    mealId: string,
    input: {
      session?: SessionKey;
      name?: string;
      items?: string[];
      imageUrl?: string;
      kcal?: number;
      protein?: number;
      carbs?: number;
      fats?: number;
    },
  ) {
    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);
    const customFound = this.findCustomMeal(state.customMealsBySession, mealId);

    if (customFound) {
      const targetSession = input.session ?? customFound.session;
      this.validateSession(targetSession);
      const nextMeal: SessionMeal = {
        ...customFound.meal,
        name: input.name?.trim() ? input.name.trim() : customFound.meal.name,
        items: input.items ? this.normalizeItems(input.items) : customFound.meal.items,
        imageUrl:
          input.imageUrl?.trim() !== undefined
            ? input.imageUrl?.trim() || undefined
            : customFound.meal.imageUrl,
        kcal: this.resolveNonNegative(
          input.kcal,
          customFound.meal.kcal,
          'kcal',
        ),
        protein: this.resolveNonNegative(
          input.protein,
          customFound.meal.protein,
          'proteina',
        ),
        carbs: this.resolveNonNegative(
          input.carbs,
          customFound.meal.carbs,
          'carboidrato',
        ),
        fats: this.resolveNonNegative(
          input.fats,
          customFound.meal.fats,
          'gordura',
        ),
      };
      state.customMealsBySession[customFound.session] =
        state.customMealsBySession[customFound.session].filter(
          (meal) => meal.id !== mealId,
        );
      state.customMealsBySession[targetSession] = [
        nextMeal,
        ...state.customMealsBySession[targetSession],
      ];
    } else {
      await this.ensureMealOwnedByUser(userId, mealId, state);
      state.mealOverrides[mealId] = {
        ...state.mealOverrides[mealId],
        ...(input.name?.trim() ? { name: input.name.trim() } : {}),
        ...(input.items ? { items: this.normalizeItems(input.items) } : {}),
        ...(input.imageUrl !== undefined
          ? { imageUrl: input.imageUrl.trim() || undefined }
          : {}),
        ...(input.kcal !== undefined
          ? { kcal: this.resolveNonNegative(input.kcal, 0, 'kcal') }
          : {}),
        ...(input.protein !== undefined
          ? { protein: this.resolveNonNegative(input.protein, 0, 'proteina') }
          : {}),
        ...(input.carbs !== undefined
          ? { carbs: this.resolveNonNegative(input.carbs, 0, 'carboidrato') }
          : {}),
        ...(input.fats !== undefined
          ? { fats: this.resolveNonNegative(input.fats, 0, 'gordura') }
          : {}),
      };
    }

    await this.prisma.checkIn.update({
      where: { id: checkIn.id },
      data: { notes: JSON.stringify(state) },
    });

    return { ok: true, mealId };
  }

  async deleteMeal(userId: string, mealId: string) {
    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);
    const customFound = this.findCustomMeal(state.customMealsBySession, mealId);

    if (customFound) {
      state.customMealsBySession[customFound.session] =
        state.customMealsBySession[customFound.session].filter(
          (meal) => meal.id !== mealId,
        );
    } else {
      await this.ensureMealOwnedByUser(userId, mealId, state);
      if (!state.deletedMealIds.includes(mealId)) {
        state.deletedMealIds.push(mealId);
      }
    }

    state.consumedMealIds = state.consumedMealIds.filter((id) => id !== mealId);
    delete state.mealOverrides[mealId];

    await this.prisma.checkIn.update({
      where: { id: checkIn.id },
      data: { notes: JSON.stringify(state) },
    });

    return { ok: true, mealId };
  }

  async consumeMeal(userId: string, mealId: string) {
    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);
    await this.ensureMealOwnedByUser(userId, mealId, state);

    if (state.deletedMealIds.includes(mealId)) {
      throw new NotFoundException('Refeicao removida para esta sessao.');
    }

    if (!state.consumedMealIds.includes(mealId)) {
      state.consumedMealIds.push(mealId);
    }

    await this.prisma.checkIn.update({
      where: { id: checkIn.id },
      data: { notes: JSON.stringify(state) },
    });

    return { ok: true, mealId, consumed: true };
  }

  async addHydration(userId: string, amount = 0.25) {
    const { start, end } = this.getTodayRange();
    const checkIn = await this.getOrCreateTodayCheckIn(userId, start, end);
    const state = this.readStateFromCheckIn(checkIn.notes);

    state.hydrationCurrent = Number(
      (state.hydrationCurrent + amount).toFixed(2),
    );

    await this.prisma.checkIn.update({
      where: { id: checkIn.id },
      data: { notes: JSON.stringify(state) },
    });

    return { ok: true, current: state.hydrationCurrent, target: 4 };
  }

  private mapMealSession(name: string): 'Cafe' | 'Almoco' | 'Janta' | 'Lanche' {
    const normalized = name.toLowerCase();
    if (normalized.includes('break') || normalized.includes('cafe'))
      return 'Cafe';
    if (normalized.includes('lunch') || normalized.includes('almoco'))
      return 'Almoco';
    if (normalized.includes('dinner') || normalized.includes('janta'))
      return 'Janta';
    return 'Lanche';
  }

  private readStateFromCheckIn(notes: string | null): CheckInState {
    if (!notes) {
      return this.getEmptyState();
    }
    try {
      const parsed = JSON.parse(notes) as Partial<CheckInState>;
      return {
        consumedMealIds: Array.isArray(parsed.consumedMealIds)
          ? parsed.consumedMealIds
          : [],
        hydrationCurrent:
          typeof parsed.hydrationCurrent === 'number'
            ? parsed.hydrationCurrent
            : 2.5,
        customMealsBySession: this.sanitizeCustomMeals(
          parsed.customMealsBySession,
        ),
        deletedMealIds: Array.isArray(parsed.deletedMealIds)
          ? parsed.deletedMealIds
          : [],
        mealOverrides:
          parsed.mealOverrides && typeof parsed.mealOverrides === 'object'
            ? parsed.mealOverrides
            : {},
      };
    } catch {
      return this.getEmptyState();
    }
  }

  private getTodayRange() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }

  private async getOrCreateTodayCheckIn(
    userId: string,
    start: Date,
    end: Date,
  ) {
    const existing = await this.prisma.checkIn.findFirst({
      where: {
        userId,
        date: { gte: start, lte: end },
      },
      orderBy: { date: 'desc' },
    });
    if (existing) return existing;
    return this.prisma.checkIn.create({
      data: {
        userId,
        date: new Date(),
        notes: JSON.stringify(this.getEmptyState()),
      },
    });
  }

  private getEmptyState(): CheckInState {
    return {
      consumedMealIds: [],
      hydrationCurrent: 2.5,
      customMealsBySession: {
        Cafe: [],
        Almoco: [],
        Janta: [],
        Lanche: [],
      },
      deletedMealIds: [],
      mealOverrides: {},
    };
  }

  private getFallbackSessions(): Record<SessionKey, SessionMeal[]> {
    return {
      Cafe: [
        {
          id: 'cafe-1',
          name: 'Overnight Oats',
          items: ['Aveia (80g)', 'Leite desnatado (200ml)', 'Chia (10g)'],
          kcal: 420,
          protein: 28,
          carbs: 52,
          fats: 9,
          consumed: false,
        },
        {
          id: 'cafe-2',
          name: 'Iogurte + Frutas',
          items: ['Iogurte natural (170g)', 'Banana (100g)', 'Morango (80g)'],
          kcal: 320,
          protein: 20,
          carbs: 42,
          fats: 8,
          consumed: false,
        },
      ],
      Almoco: [
        {
          id: 'almoco-1',
          name: 'Frango + Arroz + Feijao',
          items: ['Frango grelhado (160g)', 'Arroz cozido (150g)', 'Feijao cozido (100g)'],
          kcal: 620,
          protein: 48,
          carbs: 60,
          fats: 18,
          consumed: false,
        },
        {
          id: 'almoco-2',
          name: 'Carne Moida + Batata',
          items: ['Patinho moido (150g)', 'Batata inglesa (180g)'],
          kcal: 580,
          protein: 42,
          carbs: 55,
          fats: 17,
          consumed: false,
        },
      ],
      Janta: [
        {
          id: 'janta-1',
          name: 'Tilapia + Pure + Salada',
          items: ['Tilapia grelhada (180g)', 'Batata doce (180g)', 'Salada verde (120g)'],
          kcal: 540,
          protein: 44,
          carbs: 46,
          fats: 16,
          consumed: false,
        },
      ],
      Lanche: [
        {
          id: 'lanche-1',
          name: 'Banana + Whey',
          items: ['Banana (120g)', 'Whey protein (30g)'],
          kcal: 290,
          protein: 27,
          carbs: 33,
          fats: 4,
          consumed: false,
        },
      ],
    };
  }

  private buildSummary(
    sessions: Record<SessionKey, SessionMeal[]>,
    targets: { calories: number; protein: number; carbs: number; fats: number },
    hydrationCurrent: number,
  ) {
    const consumedMeals = Object.values(sessions)
      .flat()
      .filter((meal) => meal.consumed);
    const consumed = consumedMeals.reduce(
      (acc, meal) => {
        acc.calories += meal.kcal;
        acc.protein += meal.protein;
        acc.carbs += meal.carbs;
        acc.fats += meal.fats;
        return acc;
      },
      { calories: 0, protein: 0, carbs: 0, fats: 0 },
    );
    return {
      calories: { consumed: consumed.calories, target: targets.calories },
      protein: { consumed: consumed.protein, target: targets.protein },
      carbs: { consumed: consumed.carbs, target: targets.carbs },
      fats: { consumed: consumed.fats, target: targets.fats },
      hydration: { current: hydrationCurrent, target: 4 },
    };
  }

  private sanitizeCustomMeals(
    raw: Partial<Record<SessionKey, SessionMeal[]>> | undefined,
  ): Record<SessionKey, SessionMeal[]> {
    const empty = this.getEmptyState().customMealsBySession;
    if (!raw) return empty;
    const sanitize = (meals: SessionMeal[] | undefined) =>
      Array.isArray(meals)
        ? meals.map((meal) => ({
            ...meal,
            items: Array.isArray((meal as Partial<SessionMeal>).items)
              ? ((meal as Partial<SessionMeal>).items as string[])
              : [],
            imageUrl:
              typeof (meal as Partial<SessionMeal>).imageUrl === 'string'
                ? (meal as Partial<SessionMeal>).imageUrl
                : undefined,
          }))
        : [];
    return {
      Cafe: sanitize(raw.Cafe),
      Almoco: sanitize(raw.Almoco),
      Janta: sanitize(raw.Janta),
      Lanche: sanitize(raw.Lanche),
    };
  }

  private findCustomMeal(
    sessions: Record<SessionKey, SessionMeal[]>,
    mealId: string,
  ) {
    const keys: SessionKey[] = ['Cafe', 'Almoco', 'Janta', 'Lanche'];
    for (const session of keys) {
      const meal = sessions[session].find((current) => current.id === mealId);
      if (meal) {
        return { session, meal };
      }
    }
    return null;
  }

  private validateSession(session: SessionKey) {
    if (!['Cafe', 'Almoco', 'Janta', 'Lanche'].includes(session)) {
      throw new BadRequestException('Sessao invalida.');
    }
  }

  private validateMealInput(input: {
    name: string;
    items: string[];
    kcal: number;
    protein: number;
    carbs: number;
    fats: number;
  }) {
    if (!input.name?.trim()) {
      throw new BadRequestException('Nome da refeicao e obrigatorio.');
    }
    this.normalizeItems(input.items);
    this.resolveNonNegative(input.kcal, 0, 'kcal');
    this.resolveNonNegative(input.protein, 0, 'proteina');
    this.resolveNonNegative(input.carbs, 0, 'carboidrato');
    this.resolveNonNegative(input.fats, 0, 'gordura');
  }

  private resolveNonNegative(
    value: number | undefined,
    fallback: number,
    label: string,
  ) {
    if (value === undefined) return fallback;
    if (!Number.isFinite(value) || value < 0) {
      throw new BadRequestException(`Valor invalido para ${label}.`);
    }
    return Math.round(value);
  }

  private async ensureMealOwnedByUser(
    userId: string,
    mealId: string,
    state: CheckInState,
  ) {
    if (this.findCustomMeal(state.customMealsBySession, mealId)) {
      return;
    }

    const dietMeal = await this.prisma.meal.findFirst({
      where: {
        id: mealId,
        diet: {
          userId,
          isActive: true,
        },
      },
      select: { id: true },
    });
    if (dietMeal) {
      return;
    }

    const hasActiveDiet = await this.prisma.diet.findFirst({
      where: { userId, isActive: true },
      select: { id: true },
    });
    if (!hasActiveDiet && this.getFallbackMealIdSet().has(mealId)) {
      return;
    }

    throw new NotFoundException('Refeicao nao encontrada para este usuario.');
  }

  private getFallbackMealIdSet() {
    return new Set(
      Object.values(this.getFallbackSessions())
        .flat()
        .map((meal) => meal.id),
    );
  }

  private normalizeItems(items: string[] | undefined) {
    const normalized = (items ?? [])
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
      .slice(0, 20);
    return normalized;
  }

  private async generateMealArtDataUri(input: {
    session: SessionKey;
    name: string;
    items: string[];
  }) {
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
    const normalizedIngredients = this.extractIngredientLabels(input.items);
    if (!geminiApiKey) {
      return this.buildFallbackMealImage(input.name, normalizedIngredients);
    }
    const model =
      process.env.GEMINI_IMAGE_MODEL?.trim() || 'gemini-2.5-flash-image';
    const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS ?? 12000);
    const ingredientText = normalizedIngredients.length
      ? normalizedIngredients.join(', ')
      : input.items.join(', ');
    const artStyle =
      process.env.MEAL_ART_STYLE?.trim() ||
      'editorial food illustration, premium app artwork, semi-realistic';
    const prompt = [
      'Generate ONE realistic plated dish image for a fitness app.',
      'The image must faithfully represent ONLY these ingredients.',
      'Do not add unrelated foods, garnishes, logos or labels.',
      'Absolutely no text anywhere in the image.',
      'No letters, words, typography, watermark, handwriting, captions or symbols.',
      'Style: premium food photography + artistic lighting.',
      'Camera: 3/4 top-down angle, centered plate composition.',
      'High detail, natural ingredient color and texture.',
      'Output: final image only.',
      `Style direction: ${artStyle}.`,
      `Dish name: ${input.name}`,
      `Session: ${input.session}`,
      `Allowed ingredients: ${ingredientText}`,
    ].join('\n');

    const generatedImage = await this.requestGeminiImageDataUri({
      apiKey: geminiApiKey,
      model,
      prompt,
      timeoutMs,
    });
    if (generatedImage) {
      return generatedImage;
    }
    return this.buildFallbackMealImage(input.name, normalizedIngredients);
  }

  private async requestGeminiJson(input: {
    apiKey: string;
    model: string;
    prompt: string;
    temperature: number;
    timeoutMs: number;
  }) {
    const timeoutMs = Math.max(1500, input.timeoutMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${input.model}:generateContent?key=${input.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: input.prompt }] }],
            generationConfig: {
              temperature: input.temperature,
              responseMimeType: 'application/json',
            },
          }),
        },
      );

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      return payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  private async requestGeminiImageDataUri(input: {
    apiKey: string;
    model: string;
    prompt: string;
    timeoutMs: number;
  }) {
    const timeoutMs = Math.max(1500, input.timeoutMs);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${input.model}:generateContent?key=${input.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: input.prompt }] }],
            generationConfig: {
              responseModalities: ['TEXT', 'IMAGE'],
            },
          }),
        },
      );
      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
              inline_data?: { mime_type?: string; data?: string };
            }>;
          };
        }>;
      };

      const parts = payload.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        const camel = part.inlineData;
        const snake = part.inline_data;
        const mimeType = camel?.mimeType || snake?.mime_type || '';
        const data = camel?.data || snake?.data || '';
        if (mimeType.startsWith('image/') && data) {
          return `data:${mimeType};base64,${data}`;
        }
      }
      return null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  private buildFallbackMealImage(name: string, ingredients: string[] = []) {
    const normalizedWanted = ingredients.map((item) =>
      this.normalizeFoodName(item),
    );
    const allFoods = Object.values(this.foodCatalog).flat();
    const matched = allFoods.find((food) => {
      const candidate = this.normalizeFoodName(food.name);
      return normalizedWanted.some(
        (wanted) =>
          candidate === wanted ||
          candidate.includes(wanted) ||
          wanted.includes(candidate),
      );
    });
    if (matched) {
      return this.getFoodImageUrl(matched.id, matched.name);
    }
    return `https://source.unsplash.com/1024x1024/?${encodeURIComponent(
      `${name} plated meal`,
    )}`;
  }

  private extractIngredientLabels(items: string[]) {
    return (items ?? [])
      .map((item) => item.replace(/\([^)]*\)/g, '').trim())
      .filter((item) => item.length > 0)
      .slice(0, 10);
  }

  private async buildHeuristicCombo(session: SessionKey, prompt: string) {
    const foods = this.foodCatalog[session];
    const text = prompt.toLowerCase();
    const proteinFocused =
      text.includes('proteina') ||
      text.includes('protein') ||
      text.includes('pos treino') ||
      text.includes('pós treino');
    const lightFocused =
      text.includes('leve') ||
      text.includes('light') ||
      text.includes('cut') ||
      text.includes('deficit') ||
      text.includes('déficit');

    const ranked = [...foods].sort((a, b) => {
      const proteinDelta = b.per100g.protein - a.per100g.protein;
      const kcalDelta = a.per100g.kcal - b.per100g.kcal;
      if (proteinFocused) return proteinDelta || kcalDelta;
      if (lightFocused) return kcalDelta || proteinDelta;
      return proteinDelta;
    });

    const picked = ranked.slice(0, Math.min(3, ranked.length));
    const gramsBase = proteinFocused ? [150, 120, 100] : [120, 100, 80];
    const ingredients = picked.map((food, index) => {
      const grams = gramsBase[index] ?? 80;
      return {
        foodId: food.id,
        name: food.name,
        imageUrl: this.getFoodImageUrl(food.id, food.name),
        grams,
        kcal: Math.round((food.per100g.kcal * grams) / 100),
        protein: Math.round((food.per100g.protein * grams) / 100),
        carbs: Math.round((food.per100g.carbs * grams) / 100),
        fats: Math.round((food.per100g.fats * grams) / 100),
      };
    });

    const totals = ingredients.reduce(
      (acc, item) => {
        acc.kcal += item.kcal;
        acc.protein += item.protein;
        acc.carbs += item.carbs;
        acc.fats += item.fats;
        return acc;
      },
      { kcal: 0, protein: 0, carbs: 0, fats: 0 },
    );

    const name = proteinFocused
      ? `Combo Proteico ${session}`
      : lightFocused
        ? `Combo Leve ${session}`
        : `Combo ${session}`;
    const mealImageUrl = await this.generateMealArtDataUri({
      session,
      name,
      items: ingredients.map((item) => `${item.name} (${item.grams}g)`),
    });

    return {
      name,
      ingredients,
      totals,
      mealImageUrl,
    };
  }

  private getFoodImageUrl(foodId: string, foodName: string) {
    const known = this.foodImageById[foodId];
    if (known) return known;
    return `https://source.unsplash.com/600x600/?${encodeURIComponent(foodName + ' food')}`;
  }

  private normalizeFoodName(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }
}
