'use client';

import { CheckCircle2, PencilLine, Trash2 } from 'lucide-react';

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

type MealBadge = {
  label: string;
  className: string;
};

type SessionMealsCarouselProps = {
  activeMeals: SessionMeal[];
  fallbackMealImage: string;
  consumingMealId: string | null;
  submittingMeal: boolean;
  editingMealId: string | null;
  getMealImage: (meal: SessionMeal) => string;
  getMealBadge: (meal: SessionMeal) => MealBadge;
  onConsume: (meal: SessionMeal) => Promise<void>;
  onToggleEdit: (meal: SessionMeal) => void;
  onRemove: (meal: SessionMeal) => Promise<void>;
};

export function SessionMealsCarousel({
  activeMeals,
  fallbackMealImage,
  consumingMealId,
  submittingMeal,
  editingMealId,
  getMealImage,
  getMealBadge,
  onConsume,
  onToggleEdit,
  onRemove,
}: SessionMealsCarouselProps) {
  return (
    <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
      {activeMeals.length === 0 && (
        <article className="w-full min-w-full snap-center rounded-3xl border border-dashed border-white/20 bg-white/5 p-5">
          <h4 className="text-lg font-black text-gray-200">
            Nenhuma refeicao nessa sessao
          </h4>
          <p className="mt-2 text-sm text-gray-400">
            Use "Montar refeicao" para adicionar itens do banco ou criar manualmente.
          </p>
        </article>
      )}

      {activeMeals.map((meal) => {
        const badge = getMealBadge(meal);
        const isEditingThisMeal = editingMealId === meal.id;
        return (
          <article
            key={meal.id}
            className="w-full min-w-full snap-center rounded-3xl border border-white/10 bg-white/5 p-5"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/10">
              <img
                src={getMealImage(meal)}
                alt={meal.name}
                className="h-28 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = fallbackMealImage;
                }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute left-3 top-3">
                <span
                  className={`rounded-full border px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="absolute bottom-2 left-3 right-3">
                <h4 className="text-base font-black text-white">{meal.name}</h4>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl border border-white/10 bg-black/30 p-2 text-center text-[11px]">
              <div>
                <p className="text-gray-400">kcal</p>
                <p className="font-black text-emerald-300">{meal.kcal}</p>
              </div>
              <div>
                <p className="text-gray-400">P</p>
                <p className="font-black text-blue-300">{meal.protein}</p>
              </div>
              <div>
                <p className="text-gray-400">C</p>
                <p className="font-black text-yellow-300">{meal.carbs}</p>
              </div>
              <div>
                <p className="text-gray-400">G</p>
                <p className="font-black text-red-300">{meal.fats}</p>
              </div>
            </div>

            {meal.items?.length ? (
              <p className="mt-4 text-xs text-gray-400">Itens: {meal.items.join(', ')}</p>
            ) : (
              <p className="mt-4 text-xs text-gray-400">
                Itens calculados por macros da refeicao.
              </p>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                onClick={() => onConsume(meal)}
                className="flex items-center justify-center gap-1 rounded-xl bg-green-500 py-2 text-sm font-bold text-black disabled:opacity-60"
                disabled={consumingMealId === meal.id || meal.consumed}
              >
                <CheckCircle2 className="h-4 w-4" />
                {meal.consumed
                  ? 'Consumida'
                  : consumingMealId === meal.id
                    ? 'Salvando...'
                    : 'Consumir'}
              </button>

              <button
                onClick={() => onToggleEdit(meal)}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold ${
                  isEditingThisMeal
                    ? 'border-cyan-300/50 bg-cyan-500/10 text-cyan-200'
                    : 'border-white/20 text-gray-200'
                }`}
              >
                <span className="flex items-center justify-center gap-1">
                  <PencilLine className="h-4 w-4" />
                  {isEditingThisMeal ? 'Fechar edicao' : 'Editar'}
                </span>
              </button>

              <button
                onClick={() => onRemove(meal)}
                className="rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-gray-300 disabled:opacity-60"
                disabled={submittingMeal}
              >
                <span className="flex items-center justify-center gap-1">
                  <Trash2 className="h-4 w-4" />
                  Remover
                </span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
