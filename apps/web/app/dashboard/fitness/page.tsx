'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, Flame, Droplets, Plus } from 'lucide-react';
import { deleteJson, getJson, patchJson, postJson } from '../../../lib/api';
import { SessionMealsCarousel } from './components/SessionMealsCarousel';

const MealComposerPanel = dynamic(
  () =>
    import('./components/MealComposerPanel').then((mod) => ({
      default: mod.MealComposerPanel,
    })),
  {
    loading: () => (
      <section className="fx-neo-panel rounded-2xl p-4">
        <p className="text-sm text-slate-400">Carregando composer...</p>
      </section>
    ),
  },
);

type MacroValue = { consumed: number; target: number };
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
type ComboIngredient = {
  id: string;
  label: string;
  imageUrl?: string;
  kcal: number;
  protein: number;
  carbs: number;
  fats: number;
};
type FoodCatalogItem = {
  id: string;
  name: string;
  category: string;
  imageUrl?: string;
  per100g: { kcal: number; protein: number; carbs: number; fats: number };
};
type NutritionResponse = {
  summary: {
    calories: MacroValue;
    protein: MacroValue;
    carbs: MacroValue;
    fats: MacroValue;
    hydration: { current: number; target: number };
  };
  sessions: Record<SessionKey, SessionMeal[]>;
};
type FoodCatalogResponse = Record<SessionKey, FoodCatalogItem[]>;
type AiSuggestedComboResponse = {
  name: string;
  ingredients: Array<{
    foodId: string;
    name: string;
    imageUrl?: string;
    grams: number;
    kcal: number;
    protein: number;
    carbs: number;
    fats: number;
  }>;
  totals: { kcal: number; protein: number; carbs: number; fats: number };
  mealImageUrl?: string;
};
type AiMealArtResponse = { imageUrl: string };

export default function FitnessPage() {
  const fallbackFoodImage =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#0f172a'/><stop offset='1' stop-color='#065f46'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)' rx='16'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-size='42'>🍽️</text></svg>"
    );
  const fallbackMealImage =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      "<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop stop-color='#111827'/><stop offset='1' stop-color='#0f766e'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)' rx='16'/><text x='50%' y='54%' dominant-baseline='middle' text-anchor='middle' font-size='42'>🥗</text></svg>"
    );

  const sessions: SessionKey[] = ['Cafe', 'Almoco', 'Janta', 'Lanche'];
  const [selectedSession, setSelectedSession] = useState<SessionKey>('Cafe');
  const [activeTab, setActiveTab] = useState<'Hoje' | 'Plano' | 'Compras' | 'Historico'>('Hoje');

  const item = {
    hidden: { y: 16, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  const fallbackMeals = useMemo(
    () => ({
      Cafe: [
        { id: 'cafe-1', name: 'Overnight Oats', items: ['Aveia (80g)', 'Leite desnatado (200ml)', 'Chia (10g)'], kcal: 420, protein: 28, carbs: 52, fats: 9, consumed: false },
        { id: 'cafe-2', name: 'Iogurte + Frutas', items: ['Iogurte natural (170g)', 'Banana (100g)'], kcal: 320, protein: 20, carbs: 42, fats: 8, consumed: false },
      ],
      Almoco: [
        { id: 'almoco-1', name: 'Frango + Arroz + Feijao', items: ['Frango (160g)', 'Arroz (150g)', 'Feijao (100g)'], kcal: 620, protein: 48, carbs: 60, fats: 18, consumed: false },
        { id: 'almoco-2', name: 'Carne Moida + Batata', items: ['Patinho moido (150g)', 'Batata inglesa (180g)'], kcal: 580, protein: 42, carbs: 55, fats: 17, consumed: false },
      ],
      Janta: [{ id: 'janta-1', name: 'Tilapia + Pure + Salada', items: ['Tilapia (180g)', 'Batata doce (180g)', 'Salada (120g)'], kcal: 540, protein: 44, carbs: 46, fats: 16, consumed: false }],
      Lanche: [{ id: 'lanche-1', name: 'Banana + Whey', items: ['Banana (120g)', 'Whey (30g)'], kcal: 290, protein: 27, carbs: 33, fats: 4, consumed: false }],
    }),
    []
  );

  const [meals, setMeals] = useState(fallbackMeals);
  const [summary, setSummary] = useState({
    calories: { consumed: 1200, target: 2200 },
    protein: { consumed: 95, target: 180 },
    carbs: { consumed: 110, target: 220 },
    fats: { consumed: 32, target: 70 },
    hydration: { current: 2.5, target: 4 },
  });
  const [consumingMealId, setConsumingMealId] = useState<string | null>(null);
  const [addingHydration, setAddingHydration] = useState(false);
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [composerMode, setComposerMode] = useState<'Banco' | 'Manual'>('Banco');
  const [catalogQuery, setCatalogQuery] = useState('');
  const [composerOpen, setComposerOpen] = useState(true);
  const [composerAmount, setComposerAmount] = useState(120);
  const [composerCategory, setComposerCategory] = useState('');
  const [composerFoodId, setComposerFoodId] = useState('');
  const [submittingMeal, setSubmittingMeal] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [manualDraft, setManualDraft] = useState({
    name: '',
    kcal: '180',
    protein: '10',
    carbs: '20',
    fats: '5',
  });
  const [comboName, setComboName] = useState('');
  const [comboItems, setComboItems] = useState<ComboIngredient[]>([]);
  const [comboMealImage, setComboMealImage] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const fallbackFoodCatalog = useMemo<Record<SessionKey, FoodCatalogItem[]>>(
    () => ({
      Cafe: [
        { id: 'oats', name: 'Aveia em flocos', category: 'Base', per100g: { kcal: 389, protein: 17, carbs: 66, fats: 7 } },
        { id: 'banana', name: 'Banana', category: 'Fruta', per100g: { kcal: 89, protein: 1, carbs: 23, fats: 0 } },
        { id: 'egg', name: 'Ovo inteiro', category: 'Proteina', per100g: { kcal: 143, protein: 13, carbs: 1, fats: 10 } },
        { id: 'milk', name: 'Leite desnatado', category: 'Bebida', per100g: { kcal: 34, protein: 3.4, carbs: 5, fats: 0.1 } },
        { id: 'yogurt', name: 'Iogurte natural', category: 'Laticinio', per100g: { kcal: 61, protein: 3.5, carbs: 4.7, fats: 3.3 } },
      ],
      Almoco: [
        { id: 'rice', name: 'Arroz cozido', category: 'Carbo', per100g: { kcal: 130, protein: 2.7, carbs: 28, fats: 0.3 } },
        { id: 'beans', name: 'Feijao cozido', category: 'Leguminosa', per100g: { kcal: 76, protein: 4.8, carbs: 14, fats: 0.5 } },
        { id: 'chicken', name: 'Frango grelhado', category: 'Proteina', per100g: { kcal: 165, protein: 31, carbs: 0, fats: 3.6 } },
        { id: 'beef', name: 'Patinho moido', category: 'Proteina', per100g: { kcal: 217, protein: 26, carbs: 0, fats: 12 } },
        { id: 'salad', name: 'Salada verde', category: 'Vegetal', per100g: { kcal: 20, protein: 1.5, carbs: 3, fats: 0.2 } },
      ],
      Janta: [
        { id: 'tilapia', name: 'Tilapia grelhada', category: 'Proteina', per100g: { kcal: 129, protein: 26, carbs: 0, fats: 2.7 } },
        { id: 'sweet-potato', name: 'Batata doce', category: 'Carbo', per100g: { kcal: 86, protein: 1.6, carbs: 20, fats: 0.1 } },
        { id: 'broccoli', name: 'Brocolis', category: 'Vegetal', per100g: { kcal: 34, protein: 2.8, carbs: 7, fats: 0.4 } },
        { id: 'olive-oil', name: 'Azeite', category: 'Gordura', per100g: { kcal: 884, protein: 0, carbs: 0, fats: 100 } },
      ],
      Lanche: [
        { id: 'whey', name: 'Whey protein', category: 'Proteina', per100g: { kcal: 400, protein: 80, carbs: 8, fats: 6 } },
        { id: 'peanut-butter', name: 'Pasta de amendoim', category: 'Gordura', per100g: { kcal: 588, protein: 25, carbs: 20, fats: 50 } },
        { id: 'apple', name: 'Maca', category: 'Fruta', per100g: { kcal: 52, protein: 0.3, carbs: 14, fats: 0.2 } },
        { id: 'bread', name: 'Pao integral', category: 'Carbo', per100g: { kcal: 247, protein: 13, carbs: 41, fats: 4.2 } },
      ],
    }),
    []
  );
  const [foodCatalog, setFoodCatalog] = useState<Record<SessionKey, FoodCatalogItem[]>>(fallbackFoodCatalog);

  async function loadNutrition() {
    try {
      const [data, catalog] = await Promise.all([
        getJson<NutritionResponse>('/nutrition/today'),
        getJson<FoodCatalogResponse>('/nutrition/catalog'),
      ]);
      setMeals(data.sessions);
      setSummary(data.summary);
      setFoodCatalog(catalog);
    } catch {
      // keep fallback data when API fails
    }
  }

  useEffect(() => {
    loadNutrition();
  }, []);

  const activeMeals = meals[selectedSession] ?? [];
  const visibleMeals =
    activeTab === 'Historico'
      ? activeMeals.filter((meal) => meal.consumed)
      : activeMeals.filter((meal) => !meal.consumed);
  const calorieLeft = Math.max(summary.calories.target - summary.calories.consumed, 0);
  const ringOffset = 283 - Math.round((summary.calories.consumed / Math.max(summary.calories.target, 1)) * 283);

  function normalizeLabel(value: string) {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function parseMealItemLabel(label: string) {
    const match = label.match(/^\s*(.*?)\s*\((\d+)\s*(g|ml)?\)\s*$/i);
    if (!match) {
      return { name: label.trim(), grams: 100 };
    }
    return { name: match[1].trim(), grams: Number(match[2]) || 100 };
  }

  function cancelEditingMeal() {
    setEditingMealId(null);
    setFeedback('Edicao de refeicao cancelada.');
  }

  async function addManualMeal() {
    const name = manualDraft.name.trim();
    const kcal = Number(manualDraft.kcal);
    const protein = Number(manualDraft.protein);
    const carbs = Number(manualDraft.carbs);
    const fats = Number(manualDraft.fats);
    if (!name || !Number.isFinite(kcal) || !Number.isFinite(protein) || !Number.isFinite(carbs) || !Number.isFinite(fats)) {
      setFeedback('Preencha nome e macros validos para adicionar manualmente.');
      return;
    }
    if (kcal < 0 || protein < 0 || carbs < 0 || fats < 0) {
      setFeedback('Macros nao podem ser negativos.');
      return;
    }
    setSubmittingMeal(true);
    try {
      await postJson('/nutrition/meals', {
        session: selectedSession,
        name,
        items: [name],
        kcal,
        protein,
        carbs,
        fats,
      });
      await loadNutrition();
      setManualDraft({ name: '', kcal: '180', protein: '10', carbs: '20', fats: '5' });
      setFeedback(`"${name}" adicionada em ${selectedSession}.`);
    } catch {
      setFeedback('Nao foi possivel salvar refeicao manual. Verifique login/sincronizacao.');
    } finally {
      setSubmittingMeal(false);
    }
  }

  async function handleFavoriteAdd() {
    setSubmittingMeal(true);
    try {
      await postJson('/nutrition/meals', {
        session: selectedSession,
        name: 'Frango grelhado + arroz',
        items: ['Frango grelhado (150g)', 'Arroz cozido (130g)'],
        kcal: 420,
        protein: 34,
        carbs: 39,
        fats: 11,
      });
      await loadNutrition();
      setFeedback(`Favorito adicionado em ${selectedSession}.`);
    } catch {
      setFeedback('Falha ao adicionar favorito.');
    } finally {
      setSubmittingMeal(false);
    }
  }

  const sessionFoods = foodCatalog[selectedSession];
  const categories = Array.from(new Set(sessionFoods.map((food) => food.category)));
  const filteredFoods = sessionFoods.filter((food) => {
    const categoryOk = composerCategory ? food.category === composerCategory : true;
    const queryOk = catalogQuery ? food.name.toLowerCase().includes(catalogQuery.toLowerCase()) : true;
    return categoryOk && queryOk;
  });
  const selectedFood = filteredFoods.find((food) => food.id === composerFoodId) ?? filteredFoods[0] ?? sessionFoods[0];
  const composerPreview = selectedFood
    ? {
        kcal: Math.round((selectedFood.per100g.kcal * composerAmount) / 100),
        protein: Math.round((selectedFood.per100g.protein * composerAmount) / 100),
        carbs: Math.round((selectedFood.per100g.carbs * composerAmount) / 100),
        fats: Math.round((selectedFood.per100g.fats * composerAmount) / 100),
      }
    : { kcal: 0, protein: 0, carbs: 0, fats: 0 };
  const comboTotals = comboItems.reduce(
    (acc, item) => {
      acc.kcal += item.kcal;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fats += item.fats;
      return acc;
    },
    { kcal: 0, protein: 0, carbs: 0, fats: 0 }
  );
  const allCatalogFoods = useMemo(() => Object.values(foodCatalog).flat(), [foodCatalog]);
  const getMealImage = (meal: SessionMeal) => {
    if (meal.imageUrl) return meal.imageUrl;
    const haystack = [meal.name, ...(meal.items ?? [])].join(' ').toLowerCase();
    const match = allCatalogFoods.find((food) => haystack.includes(food.name.toLowerCase()));
    return match?.imageUrl || fallbackMealImage;
  };
  const getMealBadge = (meal: SessionMeal) => {
    if (meal.consumed) return { label: 'Consumida', className: 'bg-green-500/20 text-green-200 border-green-400/30' };
    if ((meal.items ?? []).length >= 3) return { label: 'Combo', className: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30' };
    return { label: 'Prato', className: 'bg-slate-700/70 text-slate-100 border-slate-500/55' };
  };

  useEffect(() => {
    if (!categories.length) return;
    setComposerCategory((prev) => (prev && categories.includes(prev) ? prev : categories[0]));
  }, [selectedSession, categories]);

  useEffect(() => {
    if (!filteredFoods.length) return;
    setComposerFoodId((prev) => (prev && filteredFoods.some((food) => food.id === prev) ? prev : filteredFoods[0].id));
  }, [composerCategory, catalogQuery, selectedSession]);

  useEffect(() => {
    setComboItems([]);
    setComboName('');
    setComboMealImage(null);
    setEditingMealId(null);
  }, [selectedSession]);

  function addIngredientToCombo() {
    if (!selectedFood) return;
    const label = `${selectedFood.name} (${composerAmount}g)`;
    const ingredient: ComboIngredient = {
      id: `${selectedFood.id}-${Date.now()}`,
      label,
      imageUrl: selectedFood.imageUrl,
      kcal: composerPreview.kcal,
      protein: composerPreview.protein,
      carbs: composerPreview.carbs,
      fats: composerPreview.fats,
    };
    setComboItems((prev) => [...prev, ingredient]);
    setComboMealImage((prev) => prev || selectedFood.imageUrl || null);
    setFeedback(`${selectedFood.name} entrou no combo.`);
  }

  function removeComboIngredient(ingredientId: string) {
    setComboItems((prev) => prev.filter((item) => item.id !== ingredientId));
  }

  async function saveComboMeal() {
    if (!comboItems.length) {
      setFeedback('Adicione ingredientes no combo antes de salvar.');
      return;
    }
    const totals = comboItems.reduce(
      (acc, item) => {
        acc.kcal += item.kcal;
        acc.protein += item.protein;
        acc.carbs += item.carbs;
        acc.fats += item.fats;
        return acc;
      },
      { kcal: 0, protein: 0, carbs: 0, fats: 0 }
    );
    const comboMealName = comboName.trim() || `Combo ${selectedSession}`;
    setSubmittingMeal(true);
    try {
      const resolvedImageUrl =
        comboMealImage ||
        (
          await postJson<AiMealArtResponse>('/nutrition/ai/generate-meal-art', {
            session: selectedSession,
            name: comboMealName,
            items: comboItems.map((item) => item.label),
          })
        ).imageUrl;
      const payload = {
        session: selectedSession,
        name: comboMealName,
        items: comboItems.map((item) => item.label),
        imageUrl: resolvedImageUrl,
        kcal: totals.kcal,
        protein: totals.protein,
        carbs: totals.carbs,
        fats: totals.fats,
      };
      if (editingMealId) {
        await patchJson(`/nutrition/meals/${editingMealId}`, payload);
      } else {
        await postJson('/nutrition/meals', payload);
      }
      await loadNutrition();
      setComboItems([]);
      setComboName('');
      setComboMealImage(null);
      setFeedback(
        editingMealId
          ? `Refeicao "${comboMealName}" atualizada com sucesso.`
          : `Combo "${comboMealName}" salvo em ${selectedSession}.`,
      );
      setEditingMealId(null);
    } catch {
      setFeedback('Nao foi possivel salvar combo agora.');
    } finally {
      setSubmittingMeal(false);
    }
  }

  async function suggestComboWithAi() {
    const prompt = aiPrompt.trim();
    if (prompt.length < 4) {
      setFeedback('Descreva melhor o prato para a IA (min 4 caracteres).');
      return;
    }
    setAiLoading(true);
    try {
      const suggestion = await postJson<AiSuggestedComboResponse>('/nutrition/ai/suggest-combo', {
        session: selectedSession,
        prompt,
      });
      setComboName(suggestion.name);
      setComboItems(
        suggestion.ingredients.map((item) => ({
          id: `${item.foodId}-${item.grams}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          label: `${item.name} (${item.grams}g)`,
          imageUrl: item.imageUrl,
          kcal: item.kcal,
          protein: item.protein,
          carbs: item.carbs,
          fats: item.fats,
        }))
      );
      setComboMealImage(suggestion.mealImageUrl || null);
      setFeedback('Combo sugerido pela IA aplicado. Revise e salve.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Falha ao sugerir combo com IA.');
    } finally {
      setAiLoading(false);
    }
  }

  async function regenerateMealImage() {
    if (!comboItems.length && !comboName.trim()) {
      setFeedback('Adicione itens ou nome antes de gerar imagem.');
      return;
    }
    setAiLoading(true);
    try {
      const generated = await postJson<AiMealArtResponse>('/nutrition/ai/generate-meal-art', {
        session: selectedSession,
        name: comboName.trim() || `Combo ${selectedSession}`,
        items: comboItems.map((item) => item.label),
      });
      setComboMealImage(generated.imageUrl);
      setFeedback('Imagem do prato gerada pela IA.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Falha ao gerar imagem do prato.');
    } finally {
      setAiLoading(false);
    }
  }

  async function consumeMeal(meal: SessionMeal) {
    if (consumingMealId === meal.id || meal.consumed) return;
    setConsumingMealId(meal.id);
    try {
      await postJson(`/nutrition/meals/${meal.id}/consume`);
      await loadNutrition();
      setFeedback(`"${meal.name}" marcada como consumida.`);
    } catch {
      setFeedback(`Nao foi possivel marcar "${meal.name}" como consumida.`);
    } finally {
      setConsumingMealId(null);
    }
  }

  function toggleEditMeal(meal: SessionMeal) {
    const isEditingThisMeal = editingMealId === meal.id;
    if (isEditingThisMeal) {
      cancelEditingMeal();
      return;
    }
    const itemsToParse = meal.items?.length ? meal.items : [meal.name];
    const fallbackByItem = {
      kcal: Math.round(meal.kcal / Math.max(itemsToParse.length, 1)),
      protein: Math.round(meal.protein / Math.max(itemsToParse.length, 1)),
      carbs: Math.round(meal.carbs / Math.max(itemsToParse.length, 1)),
      fats: Math.round(meal.fats / Math.max(itemsToParse.length, 1)),
    };

    const parsedIngredients = itemsToParse.map((rawLabel, index) => {
      const parsed = parseMealItemLabel(rawLabel);
      const normalizedParsed = normalizeLabel(parsed.name);
      const matchedFood =
        sessionFoods.find((food) => {
          const candidate = normalizeLabel(food.name);
          return (
            candidate === normalizedParsed ||
            candidate.includes(normalizedParsed) ||
            normalizedParsed.includes(candidate)
          );
        }) ||
        allCatalogFoods.find((food) => {
          const candidate = normalizeLabel(food.name);
          return (
            candidate === normalizedParsed ||
            candidate.includes(normalizedParsed) ||
            normalizedParsed.includes(candidate)
          );
        });

      const grams = Math.max(10, Math.min(600, parsed.grams));
      if (matchedFood) {
        return {
          id: `${matchedFood.id}-${index}-${Date.now()}`,
          label: `${matchedFood.name} (${grams}g)`,
          imageUrl: matchedFood.imageUrl,
          kcal: Math.round((matchedFood.per100g.kcal * grams) / 100),
          protein: Math.round((matchedFood.per100g.protein * grams) / 100),
          carbs: Math.round((matchedFood.per100g.carbs * grams) / 100),
          fats: Math.round((matchedFood.per100g.fats * grams) / 100),
        };
      }

      return {
        id: `manual-${index}-${Date.now()}`,
        label: `${parsed.name} (${grams}g)`,
        imageUrl: undefined,
        kcal: fallbackByItem.kcal,
        protein: fallbackByItem.protein,
        carbs: fallbackByItem.carbs,
        fats: fallbackByItem.fats,
      };
    });

    setComposerOpen(true);
    setComposerMode('Banco');
    setComboName(meal.name);
    setComboMealImage(getMealImage(meal));
    setComboItems(parsedIngredients);
    setEditingMealId(meal.id);
    setFeedback(
      `Editando "${meal.name}" no composer. Ajuste ingredientes e clique em salvar edicao.`,
    );
  }

  async function removeMeal(meal: SessionMeal) {
    if (submittingMeal) return;
    setSubmittingMeal(true);
    try {
      await deleteJson(`/nutrition/meals/${meal.id}`);
      if (editingMealId === meal.id) {
        setEditingMealId(null);
      }
      await loadNutrition();
      setFeedback(`"${meal.name}" removida da sessao.`);
    } catch {
      setFeedback(`Nao foi possivel remover "${meal.name}".`);
    } finally {
      setSubmittingMeal(false);
    }
  }

  return (
    <motion.div
      initial="hidden"
      animate="show"
      className="fx-neo-root max-w-md mx-auto space-y-4 rounded-3xl p-3 pt-4 pb-24 shadow-[0_24px_42px_-28px_rgba(2,8,23,0.95)]"
    >
      <div className="flex items-center justify-between px-1">
        <Link
          href="/hub"
          className="fx-neo-inset inline-flex h-10 items-center gap-2 rounded-full px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-200 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Hub
        </Link>
        <div className="h-9 w-9 rounded-full border border-white/12 bg-linear-to-tr from-slate-700/50 to-slate-900/80 shadow-[0_0_0_1px_rgba(148,163,184,0.15)]" />
      </div>

      <div className="flex items-center justify-between px-1">
        <h1 className="bg-linear-to-r from-green-400 to-cyan-400 bg-clip-text text-2xl font-black italic tracking-tighter text-transparent">
          FITNESS & DIET
        </h1>
        <div className="flex items-center gap-1 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400">
          <Flame className="h-3 w-3 fill-current" />
          12 DAY STREAK
        </div>
      </div>

      <motion.section variants={item} className="grid grid-cols-2 gap-4">
        <div className="fx-neo-panel rounded-3xl p-4">
          <div className="relative mx-auto h-28 w-28">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#2A2A2A" strokeWidth="8" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="#22c55e"
                strokeWidth="8"
                strokeDasharray="283"
                strokeDashoffset={Math.max(0, Math.min(283, ringOffset))}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black">{calorieLeft}</span>
              <span className="text-[10px] uppercase tracking-widest text-slate-400">left</span>
            </div>
          </div>
        </div>
        <div className="fx-neo-panel space-y-3 rounded-3xl p-4">
          {[
            {
              label: 'Proteina',
              value: `${summary.protein.consumed}/${summary.protein.target}g`,
              width: `${Math.min(100, Math.round((summary.protein.consumed / Math.max(summary.protein.target, 1)) * 100))}%`,
              color: 'bg-blue-500',
            },
            {
              label: 'Carbs',
              value: `${summary.carbs.consumed}/${summary.carbs.target}g`,
              width: `${Math.min(100, Math.round((summary.carbs.consumed / Math.max(summary.carbs.target, 1)) * 100))}%`,
              color: 'bg-yellow-500',
            },
            {
              label: 'Fats',
              value: `${summary.fats.consumed}/${summary.fats.target}g`,
              width: `${Math.min(100, Math.round((summary.fats.consumed / Math.max(summary.fats.target, 1)) * 100))}%`,
              color: 'bg-red-500',
            },
          ].map((macro) => (
            <div key={macro.label}>
              <div className="mb-1 flex justify-between text-xs text-slate-400">
                <span>{macro.label}</span>
                <span>{macro.value}</span>
              </div>
              <div className="fx-neo-inset h-2 overflow-hidden rounded-full">
                <div className={`h-full ${macro.color}`} style={{ width: macro.width }} />
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      <motion.section variants={item} className="space-y-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {sessions.map((session) => {
            const active = selectedSession === session;
            return (
              <button
                key={session}
                onClick={() => setSelectedSession(session)}
                className={`fx-relief-chip inline-flex h-9 w-[84px] shrink-0 items-center justify-center overflow-hidden whitespace-nowrap px-0 text-[11px] font-bold uppercase tracking-[0.08em] ${
                  active
                    ? 'fx-relief-chip-active'
                    : ''
                }`}
              >
                {session}
              </button>
            );
          })}
        </div>
      </motion.section>

      <motion.section variants={item} className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            {activeTab === 'Historico' ? 'Historico da sessao' : 'Refeicoes da sessao'}
          </h3>
          <span className="text-xs text-slate-400">
            {activeTab === 'Historico' ? 'consumidas' : 'carrossel'}
          </span>
        </div>
        <SessionMealsCarousel
          activeMeals={visibleMeals}
          fallbackMealImage={fallbackMealImage}
          consumingMealId={consumingMealId}
          submittingMeal={submittingMeal}
          editingMealId={editingMealId}
          getMealImage={getMealImage}
          getMealBadge={getMealBadge}
          onConsume={consumeMeal}
          onToggleEdit={toggleEditMeal}
          onRemove={removeMeal}
        />
      </motion.section>

      <motion.div variants={item}>
        <MealComposerPanel
          selectedSession={selectedSession}
          composerOpen={composerOpen}
          composerMode={composerMode}
          catalogQuery={catalogQuery}
          composerCategory={composerCategory}
          composerFoodId={composerFoodId}
          filteredFoods={filteredFoods}
          categories={categories}
          selectedFood={selectedFood}
          fallbackFoodImage={fallbackFoodImage}
          fallbackMealImage={fallbackMealImage}
          composerAmount={composerAmount}
          composerPreview={composerPreview}
          comboName={comboName}
          comboItems={comboItems}
          comboMealImage={comboMealImage}
          comboTotals={comboTotals}
          aiPrompt={aiPrompt}
          aiLoading={aiLoading}
          manualDraft={manualDraft}
          feedback={feedback}
          submittingMeal={submittingMeal}
          editingMealId={editingMealId}
          onToggleComposer={() => setComposerOpen((prev) => !prev)}
          onCancelEditMeal={cancelEditingMeal}
          onScannerSoon={() =>
            setFeedback(
              'Scanner em breve: reconhecimento por camera em desenvolvimento.',
            )
          }
          onFavoriteAdd={handleFavoriteAdd}
          onSetComposerMode={setComposerMode}
          onSetCatalogQuery={setCatalogQuery}
          onSetComposerCategory={setComposerCategory}
          onSetComposerFoodId={setComposerFoodId}
          onSetComposerAmount={setComposerAmount}
          onAddIngredientToCombo={addIngredientToCombo}
          onSetAiPrompt={setAiPrompt}
          onSuggestComboWithAi={suggestComboWithAi}
          onSetComboName={setComboName}
          onRegenerateMealImage={regenerateMealImage}
          onRemoveComboIngredient={removeComboIngredient}
          onSaveComboMeal={saveComboMeal}
          onSetManualDraft={setManualDraft}
          onAddManualMeal={addManualMeal}
        />
      </motion.div>

      <motion.section
        variants={item}
        className="fx-neo-panel flex items-center justify-between rounded-2xl p-4"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/20 p-2 text-blue-300">
            <Droplets className="h-5 w-5 fill-current" />
          </div>
          <div>
            <p className="text-xl font-black">
              {summary.hydration.current}L{' '}
              <span className="text-sm font-normal text-slate-400">/ {summary.hydration.target}L</span>
            </p>
            <p className="text-xs text-blue-300">Hidratacao em dia</p>
          </div>
        </div>
        <button
          onClick={async () => {
            if (addingHydration) return;
            setAddingHydration(true);
            try {
              await postJson('/nutrition/hydration/add', { amount: 0.25 });
              await loadNutrition();
              setFeedback('Hidratacao atualizada.');
            } catch {
              setFeedback('Nao foi possivel atualizar hidratacao.');
            } finally {
              setAddingHydration(false);
            }
          }}
          className="fx-neo-btn fx-neo-btn-secondary rounded-full p-2 transition hover:scale-110 disabled:opacity-60"
          disabled={addingHydration}
        >
          <Plus className="h-4 w-4" />
        </button>
      </motion.section>

      <motion.section variants={item} className="grid grid-cols-4 gap-2">
        {['Hoje', 'Plano', 'Compras', 'Historico'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as 'Hoje' | 'Plano' | 'Compras' | 'Historico')}
            className={`fx-neo-chip rounded-xl px-2 py-2 text-[11px] font-bold uppercase tracking-wider ${
              activeTab === tab
                ? 'fx-neo-chip-active'
                : ''
            }`}
          >
            {tab}
          </button>
        ))}
      </motion.section>

      {activeTab === 'Plano' && (
        <motion.section variants={item} className="fx-neo-panel rounded-2xl p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Plano alimentar</h3>
          <p className="mt-2 text-sm text-slate-300">Objetivo: bater 2200 kcal com foco em proteina.</p>
        </motion.section>
      )}
      {activeTab === 'Compras' && (
        <motion.section variants={item} className="fx-neo-panel rounded-2xl p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Lista de compras</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-300">
            <li>- Frango</li>
            <li>- Ovos</li>
            <li>- Arroz</li>
            <li>- Iogurte natural</li>
          </ul>
        </motion.section>
      )}
      {activeTab === 'Historico' && (
        <motion.section variants={item} className="fx-neo-panel rounded-2xl p-4">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">Historico do dia</h3>
          <p className="mt-2 text-sm text-slate-300">
            Refeicoes consumidas: {activeMeals.filter((meal) => meal.consumed).length}/{activeMeals.length}
          </p>
        </motion.section>
      )}

    </motion.div>
  );
}
