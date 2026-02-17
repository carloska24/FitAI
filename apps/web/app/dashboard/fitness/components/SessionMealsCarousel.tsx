'use client';

import { Check, ChevronDown, Sparkles, Trash2, UtensilsCrossed } from 'lucide-react';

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

function parseMealItem(item: string) {
  const match = item.match(/^\s*(.*?)\s*\(([^)]+)\)\s*$/);
  if (!match) {
    return { name: item.trim(), amount: '-' };
  }
  return { name: match[1].trim(), amount: match[2].trim() };
}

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
        <article className="fx-neo-panel w-full min-w-full snap-center rounded-3xl border border-dashed border-slate-500/25 p-5">
          <h4 className="text-lg font-black text-slate-100">
            Nenhuma refeicao nessa sessao
          </h4>
          <p className="mt-2 text-sm text-slate-400">
            Use "Montar refeicao" para adicionar itens do banco ou criar manualmente.
          </p>
        </article>
      )}

      {activeMeals.map((meal) => {
        const badge = getMealBadge(meal);
        const isEditingThisMeal = editingMealId === meal.id;
        const ingredientsCount = meal.items?.length ?? 0;

        return (
          <article
            key={meal.id}
            className="fx-neo-panel w-full min-w-full snap-center overflow-hidden rounded-[22px] border border-white/10 p-0"
          >
            <div className="relative">
              <img
                src={getMealImage(meal)}
                alt={meal.name}
                className="h-62 w-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = fallbackMealImage;
                }}
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-black/10" />
              <div className="absolute left-3 top-3">
                <span
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h4 className="text-[35px] leading-[0.9] font-black tracking-[-0.03em] text-white drop-shadow-lg">
                  {meal.name}
                </h4>
              </div>
            </div>

            <section className="border-y border-white/10 bg-[#071221]/88">
              <div className="grid grid-cols-4 divide-x divide-white/10 text-center">
                <div className="py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">K</p>
                  <p className="text-xl font-black text-slate-100">{meal.kcal}</p>
                </div>
                <div className="py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">P</p>
                  <p className="text-xl font-black text-slate-100">{meal.protein}</p>
                </div>
                <div className="py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">C</p>
                  <p className="text-xl font-black text-slate-100">{meal.carbs}</p>
                </div>
                <div className="py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">G</p>
                  <p className="text-xl font-black text-slate-100">{meal.fats}</p>
                </div>
              </div>
            </section>

            <details className="mx-3 mt-1">
              <summary className="list-none cursor-pointer">
                <div className="relative py-3">
                  <div className="h-px bg-white/12" />
                  <span className="absolute left-1/2 top-1/2 inline-flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-emerald-300/45 bg-[#071221] text-emerald-300 shadow-[0_0_0_3px_rgba(7,18,33,1)] transition group-open:rotate-180">
                    <ChevronDown className="h-4 w-4" />
                  </span>
                </div>
              </summary>
              <div className="rounded-lg border border-white/10 bg-linear-to-b from-[#08182f]/95 to-[#050d1a]/95 p-3">
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-slate-300">
                    Ingredientes do combo
                  </p>
                  <span className="rounded-md border border-white/12 bg-white/4 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                    {ingredientsCount} itens
                  </span>
                </div>
                {ingredientsCount ? (
                  <div className="space-y-2">
                    {meal.items.map((raw, index) => {
                      const ingredient = parseMealItem(raw);
                      return (
                        <div
                          key={`${meal.id}-${index}-${raw}`}
                          className="flex items-center justify-between rounded-md border border-white/8 bg-black/22 px-2.5 py-1.5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-emerald-300/25 bg-emerald-400/8 text-[10px] font-bold text-emerald-200">
                              {index + 1}
                            </span>
                            <span className="truncate text-sm font-semibold text-slate-100">
                              {ingredient.name}
                            </span>
                          </div>
                          <span className="rounded-md border border-cyan-300/20 bg-cyan-400/8 px-2 py-0.5 text-xs font-semibold text-cyan-100">
                            {ingredient.amount}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400">
                    Itens calculados por macros da refeicao.
                  </p>
                )}
              </div>
            </details>

            <div className="mx-3 mt-3 mb-3 grid grid-cols-3 gap-2">
              <button
                onClick={() => onConsume(meal)}
                title={
                  meal.consumed
                    ? 'Refeicao consumida'
                    : consumingMealId === meal.id
                      ? 'Salvando consumo'
                      : 'Consumir refeicao'
                }
                aria-label={
                  meal.consumed
                    ? 'Refeicao consumida'
                    : consumingMealId === meal.id
                      ? 'Salvando consumo'
                      : 'Consumir refeicao'
                }
                className="rounded-lg border border-emerald-300/30 bg-linear-to-b from-emerald-200 to-emerald-400 px-3 py-3 text-emerald-950 transition hover:brightness-105 disabled:opacity-60"
                disabled={consumingMealId === meal.id || meal.consumed}
              >
                <span className="flex items-center justify-center">
                  {meal.consumed ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <UtensilsCrossed className="h-5 w-5" />
                  )}
                </span>
              </button>

              <button
                onClick={() => onToggleEdit(meal)}
                title={isEditingThisMeal ? 'Fechar edicao' : 'Modificar prato'}
                aria-label={isEditingThisMeal ? 'Fechar edicao' : 'Modificar prato'}
                className={`rounded-lg border px-3 py-3 text-slate-100 transition hover:bg-white/12 ${
                  isEditingThisMeal
                    ? 'border-slate-200/40 bg-white/12'
                    : 'border-slate-300/20 bg-white/3'
                }`}
              >
                <Sparkles className="h-5 w-5" />
              </button>

              <button
                onClick={() => onRemove(meal)}
                title="Jogar prato no lixo"
                aria-label="Jogar prato no lixo"
                className="rounded-lg border border-rose-200/25 bg-rose-900/20 px-3 py-3 text-rose-100 transition hover:bg-rose-900/35 disabled:opacity-60"
                disabled={submittingMeal}
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
