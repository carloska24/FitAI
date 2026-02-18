'use client';

import { Check, Sparkles, Trash2, UtensilsCrossed } from 'lucide-react';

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
        const macroCards = [
          {
            key: 'kcal',
            label: 'Calorias',
            short: 'K',
            value: meal.kcal,
            accent: 'from-amber-200/30 via-amber-200/5 to-transparent',
            labelColor: 'text-amber-100/80',
            shortClass:
              'border-amber-100/35 bg-amber-100/10 text-amber-50 shadow-[inset_0_0_18px_rgba(251,191,36,0.08)]',
            valueClass: 'text-amber-100 drop-shadow-[0_0_10px_rgba(251,191,36,0.25)]',
          },
          {
            key: 'protein',
            label: 'Proteina',
            short: 'P',
            value: meal.protein,
            accent: 'from-emerald-200/30 via-emerald-200/5 to-transparent',
            labelColor: 'text-emerald-100/80',
            shortClass:
              'border-emerald-100/35 bg-emerald-100/10 text-emerald-50 shadow-[inset_0_0_18px_rgba(16,185,129,0.08)]',
            valueClass: 'text-emerald-100 drop-shadow-[0_0_10px_rgba(16,185,129,0.28)]',
          },
          {
            key: 'carbs',
            label: 'Carbo',
            short: 'C',
            value: meal.carbs,
            accent: 'from-cyan-200/30 via-cyan-200/5 to-transparent',
            labelColor: 'text-cyan-100/80',
            shortClass:
              'border-cyan-100/35 bg-cyan-100/10 text-cyan-50 shadow-[inset_0_0_18px_rgba(34,211,238,0.08)]',
            valueClass: 'text-cyan-100 drop-shadow-[0_0_10px_rgba(34,211,238,0.28)]',
          },
          {
            key: 'fats',
            label: 'Gordura',
            short: 'G',
            value: meal.fats,
            accent: 'from-rose-200/30 via-rose-200/5 to-transparent',
            labelColor: 'text-rose-100/80',
            shortClass:
              'border-rose-100/35 bg-rose-100/10 text-rose-50 shadow-[inset_0_0_18px_rgba(244,63,94,0.08)]',
            valueClass: 'text-rose-100 drop-shadow-[0_0_10px_rgba(244,63,94,0.25)]',
          },
        ];

        return (
          <article
            key={meal.id}
            className="fx-neo-panel w-full min-w-full snap-center overflow-hidden rounded-[22px] border border-white/12 bg-black p-0 shadow-[0_24px_60px_-35px_rgba(0,0,0,0.98)]"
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
              <div className="absolute inset-0 bg-linear-to-t from-black/95 via-black/42 to-black/20" />
              <div className="absolute left-3 top-3">
                <span
                  className={`rounded-full border border-cyan-200/35 bg-[#06101f]/84 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-cyan-100 shadow-[0_8px_18px_-14px_rgba(6,182,212,0.8)] backdrop-blur-xs ${badge.className}`}
                >
                  {badge.label}
                </span>
              </div>
            </div>

            <section className="border-y border-white/12 bg-black">
              <div className="grid grid-cols-4">
                {macroCards.map((macro, index) => (
                  <div
                    key={`${meal.id}-${macro.key}`}
                    className={`relative px-1.5 py-2 text-center ${
                      index < macroCards.length - 1
                        ? 'after:absolute after:right-0 after:top-2 after:h-[78%] after:w-px after:bg-linear-to-b after:from-transparent after:via-white/16 after:to-transparent'
                        : ''
                    }`}
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-2 top-0 h-10 bg-linear-to-b ${macro.accent}`}
                    />
                    <p
                      className={`relative inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${macro.labelColor}`}
                    >
                      <span className="h-px w-3.5 bg-white/25" />
                      {macro.label}
                    </p>
                    <div className="relative mt-2 flex justify-center">
                      <span
                        className={`inline-flex min-w-7 items-center justify-center rounded-full border px-2 py-0.5 text-[10px] font-bold tracking-[0.22em] ${macro.shortClass}`}
                      >
                        {macro.short}
                      </span>
                    </div>
                    <p className={`relative mt-1 text-[27px] leading-none font-black ${macro.valueClass}`}>
                      {macro.value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <details className="group mx-3 mt-1">
              <summary className="list-none cursor-pointer">
                <div className="relative py-3">
                  <div className="h-px bg-white/12" />
                  <span className="fx-relief-btn fx-relief-btn-expand absolute left-1/2 top-1/2 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-0">
                    <span
                      aria-hidden="true"
                      className="block h-6 w-6 bg-[url('/textures/icon-expand-3d-crystal.svg?v=1')] bg-contain bg-center bg-no-repeat transition-transform duration-200 group-open:rotate-180"
                    />
                  </span>
                </div>
              </summary>
              <div className="rounded-lg border border-white/12 bg-black p-3">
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

            <div className="mx-3 mt-1 mb-2 grid grid-cols-3 gap-2">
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
                className="fx-relief-btn fx-relief-btn-consume mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full p-0 disabled:opacity-60"
                disabled={consumingMealId === meal.id || meal.consumed}
              >
                <span className="flex items-center justify-center">
                  {meal.consumed ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <UtensilsCrossed className="h-6 w-6" />
                  )}
                </span>
              </button>

              <button
                onClick={() => onToggleEdit(meal)}
                title={isEditingThisMeal ? 'Fechar edicao' : 'Modificar prato'}
                aria-label={isEditingThisMeal ? 'Fechar edicao' : 'Modificar prato'}
                className={`fx-relief-btn fx-relief-btn-edit mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full p-0 ${
                  isEditingThisMeal
                    ? 'brightness-110'
                    : ''
                }`}
              >
                <Sparkles className="h-6 w-6" />
              </button>

              <button
                onClick={() => onRemove(meal)}
                title="Jogar prato no lixo"
                aria-label="Jogar prato no lixo"
                className="fx-relief-btn fx-relief-btn-remove mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full p-0 disabled:opacity-60"
                disabled={submittingMeal}
              >
                <Trash2 className="h-6 w-6" />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
