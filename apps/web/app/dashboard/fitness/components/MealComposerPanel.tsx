'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Search, Sparkles, UtensilsCrossed } from 'lucide-react';

type SessionKey = 'Cafe' | 'Almoco' | 'Janta' | 'Lanche';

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

type MealComposerPanelProps = {
  selectedSession: SessionKey;
  composerOpen: boolean;
  composerMode: 'Banco' | 'Manual';
  catalogQuery: string;
  composerCategory: string;
  composerFoodId: string;
  filteredFoods: FoodCatalogItem[];
  categories: string[];
  selectedFood?: FoodCatalogItem;
  fallbackFoodImage: string;
  fallbackMealImage: string;
  composerAmount: number;
  composerPreview: { kcal: number; protein: number; carbs: number; fats: number };
  comboName: string;
  comboItems: ComboIngredient[];
  comboMealImage: string | null;
  comboTotals: { kcal: number; protein: number; carbs: number; fats: number };
  aiPrompt: string;
  aiLoading: boolean;
  manualDraft: {
    name: string;
    kcal: string;
    protein: string;
    carbs: string;
    fats: string;
  };
  feedback: string;
  submittingMeal: boolean;
  editingMealId: string | null;
  onToggleComposer: () => void;
  onCancelEditMeal: () => void;
  onScannerSoon: () => void;
  onFavoriteAdd: () => void;
  onSetComposerMode: (mode: 'Banco' | 'Manual') => void;
  onSetCatalogQuery: (value: string) => void;
  onSetComposerCategory: (value: string) => void;
  onSetComposerFoodId: (value: string) => void;
  onSetComposerAmount: (value: number) => void;
  onAddIngredientToCombo: () => void;
  onSetAiPrompt: (value: string) => void;
  onSuggestComboWithAi: () => void;
  onSetComboName: (value: string) => void;
  onRegenerateMealImage: () => void;
  onRemoveComboIngredient: (id: string) => void;
  onSaveComboMeal: () => void;
  onSetManualDraft: (
    updater: (prev: {
      name: string;
      kcal: string;
      protein: string;
      carbs: string;
      fats: string;
    }) => {
      name: string;
      kcal: string;
      protein: string;
      carbs: string;
      fats: string;
    },
  ) => void;
  onAddManualMeal: () => void;
};

export function MealComposerPanel({
  selectedSession,
  composerOpen,
  composerMode,
  catalogQuery,
  composerCategory,
  composerFoodId,
  filteredFoods,
  categories,
  selectedFood,
  fallbackFoodImage,
  fallbackMealImage,
  composerAmount,
  composerPreview,
  comboName,
  comboItems,
  comboMealImage,
  comboTotals,
  aiPrompt,
  aiLoading,
  manualDraft,
  feedback,
  submittingMeal,
  editingMealId,
  onToggleComposer,
  onCancelEditMeal,
  onScannerSoon,
  onFavoriteAdd,
  onSetComposerMode,
  onSetCatalogQuery,
  onSetComposerCategory,
  onSetComposerFoodId,
  onSetComposerAmount,
  onAddIngredientToCombo,
  onSetAiPrompt,
  onSuggestComboWithAi,
  onSetComboName,
  onRegenerateMealImage,
  onRemoveComboIngredient,
  onSaveComboMeal,
  onSetManualDraft,
  onAddManualMeal,
}: MealComposerPanelProps) {
  return (
    <section className="fx-neo-panel space-y-3 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
          Montar refeicao
        </h3>
        <span className="text-xs text-slate-400">
          {editingMealId ? 'Editando refeicao' : selectedSession}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={onToggleComposer}
          className="fx-neo-btn flex items-center justify-center gap-1 py-2 text-xs font-bold"
        >
          <UtensilsCrossed className="h-3.5 w-3.5" />
          {composerOpen ? 'Fechar' : 'Montar'}
        </button>
        <button
          onClick={onScannerSoon}
          className="fx-neo-btn fx-neo-btn-secondary flex items-center justify-center gap-1 py-2 text-xs font-bold"
        >
          <Camera className="h-3.5 w-3.5" />
          Scanner
        </button>
        <button
          onClick={editingMealId ? onCancelEditMeal : onFavoriteAdd}
          className={`fx-neo-btn py-2 text-xs font-bold disabled:opacity-60 ${
            editingMealId ? 'fx-neo-btn-danger' : ''
          }`}
          disabled={submittingMeal}
        >
          {editingMealId ? 'Cancelar edicao' : 'Favorito'}
        </button>
      </div>

      {composerOpen && (
        <div className="fx-neo-inset space-y-3 rounded-xl border border-emerald-400/20 p-3">
          <div className="fx-neo-inset grid grid-cols-2 gap-2 rounded-xl p-1">
            {(['Banco', 'Manual'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => onSetComposerMode(mode)}
                className={`fx-neo-btn rounded-lg py-2 text-xs font-bold ${
                  composerMode === mode ? 'fx-neo-btn-primary' : 'text-slate-300'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {composerMode === 'Banco' && (
            <>
              <div className="fx-neo-input flex items-center gap-2 rounded-xl px-3 py-2">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  placeholder="Buscar no banco (ex: banana, frango)..."
                  value={catalogQuery}
                  onChange={(e) => onSetCatalogQuery(e.target.value)}
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => onSetComposerCategory(category)}
                    className={`fx-neo-chip rounded-full px-3 py-1 text-xs font-bold ${
                      composerCategory === category
                        ? 'fx-neo-chip-active'
                        : ''
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-wide text-slate-400">
                  Banco de alimentos
                </label>
                <select
                  value={composerFoodId}
                  onChange={(e) => onSetComposerFoodId(e.target.value)}
                  className="fx-neo-input w-full rounded-xl px-3 py-2 text-sm outline-none"
                >
                  {filteredFoods.map((food) => (
                    <option key={food.id} value={food.id}>
                      {food.name}
                    </option>
                  ))}
                </select>
              </div>
              {selectedFood && (
                <div className="fx-neo-panel flex items-center gap-3 rounded-xl p-2">
                  <img
                    src={selectedFood.imageUrl || fallbackFoodImage}
                    alt={selectedFood.name}
                    className="h-12 w-12 rounded-lg object-cover"
                    onError={(e) => {
                      e.currentTarget.src = fallbackFoodImage;
                    }}
                  />
                  <div>
                    <p className="text-sm font-bold text-white">{selectedFood.name}</p>
                    <p className="text-xs text-slate-400">Foto de referencia do alimento</p>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-wide text-slate-400">
                    Quantidade
                  </span>
                  <span className="text-sm font-bold text-emerald-300">
                    {composerAmount}g
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={400}
                  step={10}
                  value={composerAmount}
                  onChange={(e) => onSetComposerAmount(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => onSetComposerAmount(Math.max(40, composerAmount - 10))}
                    className="fx-neo-btn rounded-lg py-1.5 text-xs"
                  >
                    -10g
                  </button>
                  <button
                    onClick={() => onSetComposerAmount(100)}
                    className="fx-neo-btn rounded-lg py-1.5 text-xs"
                  >
                    100g
                  </button>
                  <button
                    onClick={() => onSetComposerAmount(Math.min(400, composerAmount + 10))}
                    className="fx-neo-btn rounded-lg py-1.5 text-xs"
                  >
                    +10g
                  </button>
                </div>
              </div>
              <div className="fx-neo-inset grid grid-cols-4 gap-2 rounded-xl p-2 text-center text-xs">
                <div>
                  <p className="text-slate-400">kcal</p>
                  <p className="font-black text-emerald-300">{composerPreview.kcal}</p>
                </div>
                <div>
                  <p className="text-slate-400">P</p>
                  <p className="font-black text-blue-300">{composerPreview.protein}</p>
                </div>
                <div>
                  <p className="text-slate-400">C</p>
                  <p className="font-black text-yellow-300">{composerPreview.carbs}</p>
                </div>
                <div>
                  <p className="text-slate-400">G</p>
                  <p className="font-black text-red-300">{composerPreview.fats}</p>
                </div>
              </div>
              <button
                onClick={onAddIngredientToCombo}
                className="fx-neo-btn fx-neo-btn-primary w-full rounded-xl py-2 text-sm font-black disabled:opacity-60"
                disabled={submittingMeal}
              >
                + Adicionar ingrediente ao combo
              </button>
              <div className="fx-neo-inset space-y-2 rounded-xl border border-emerald-400/20 p-3">
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <input
                    value={aiPrompt}
                    onChange={(e) => onSetAiPrompt(e.target.value)}
                    placeholder="IA: ex. combo para cafe pre-treino com alta proteina"
                    className="fx-neo-input w-full rounded-lg px-3 py-2 text-sm outline-none"
                  />
                  <button
                    onClick={onSuggestComboWithAi}
                    className="fx-neo-btn fx-neo-btn-secondary inline-flex items-center justify-center gap-1 rounded-lg px-3 text-xs font-bold disabled:opacity-60"
                    disabled={aiLoading}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {aiLoading ? 'Gerando...' : 'IA'}
                  </button>
                </div>
                <input
                  value={comboName}
                  onChange={(e) => onSetComboName(e.target.value)}
                  placeholder={`Nome do prato (ex: Cafe completo)`}
                  className="fx-neo-input w-full rounded-lg px-3 py-2 text-sm outline-none"
                />
                <div className="fx-neo-panel flex items-center gap-3 rounded-lg p-2">
                  <div className="h-14 w-14 overflow-hidden rounded-lg">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.img
                        key={comboMealImage || `fallback-${selectedSession}`}
                        src={comboMealImage || fallbackMealImage}
                        alt={comboName || `Combo ${selectedSession}`}
                        className="h-14 w-14 object-cover"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.25 }}
                        onError={(e) => {
                          e.currentTarget.src = fallbackMealImage;
                        }}
                      />
                    </AnimatePresence>
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-slate-400">Imagem do prato</p>
                    <p className="text-sm font-semibold text-slate-200">
                      {comboName || `Combo ${selectedSession}`}
                    </p>
                  </div>
                  <button
                    onClick={onRegenerateMealImage}
                    className="fx-neo-btn fx-neo-btn-secondary inline-flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-bold disabled:opacity-60"
                    disabled={aiLoading}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {aiLoading ? '...' : 'Gerar'}
                  </button>
                </div>
                {comboItems.length === 0 ? (
                  <p className="text-xs text-slate-400">Nenhum ingrediente no combo ainda.</p>
                ) : (
                  <div className="space-y-1">
                    {comboItems.map((ingredient) => (
                      <div
                        key={ingredient.id}
                        className="fx-neo-panel flex items-center justify-between rounded-lg px-2 py-1 text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <img
                            src={ingredient.imageUrl || fallbackFoodImage}
                            alt={ingredient.label}
                            className="h-6 w-6 rounded object-cover"
                            onError={(e) => {
                              e.currentTarget.src = fallbackFoodImage;
                            }}
                          />
                          <span className="text-slate-200">{ingredient.label}</span>
                        </div>
                        <button
                          onClick={() => onRemoveComboIngredient(ingredient.id)}
                          className="text-slate-400 hover:text-red-300"
                        >
                          remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="fx-neo-inset grid grid-cols-4 gap-2 rounded-lg p-2 text-center text-[11px]">
                  <div>
                    <p className="text-slate-400">kcal</p>
                    <p className="font-black text-emerald-300">{comboTotals.kcal}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">P</p>
                    <p className="font-black text-blue-300">{comboTotals.protein}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">C</p>
                    <p className="font-black text-yellow-300">{comboTotals.carbs}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">G</p>
                    <p className="font-black text-red-300">{comboTotals.fats}</p>
                  </div>
                </div>
                <button
                  onClick={onSaveComboMeal}
                  className="fx-neo-btn fx-neo-btn-primary w-full rounded-xl py-2 text-sm font-black disabled:opacity-60"
                  disabled={submittingMeal || comboItems.length === 0}
                >
                  {submittingMeal
                    ? editingMealId
                      ? 'Salvando edicao...'
                      : 'Salvando combo...'
                    : editingMealId
                      ? 'Salvar edicao da refeicao'
                      : `Salvar combo em ${selectedSession}`}
                </button>
              </div>
            </>
          )}

          {composerMode === 'Manual' && (
            <>
              <input
                value={manualDraft.name}
                onChange={(e) =>
                  onSetManualDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Nome da refeicao manual"
                className="fx-neo-input w-full rounded-xl px-3 py-2 text-sm outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  value={manualDraft.kcal}
                  onChange={(e) =>
                    onSetManualDraft((prev) => ({ ...prev, kcal: e.target.value }))
                  }
                  placeholder="kcal"
                  className="fx-neo-input rounded-xl px-3 py-2 text-sm outline-none"
                />
                <input
                  value={manualDraft.protein}
                  onChange={(e) =>
                    onSetManualDraft((prev) => ({ ...prev, protein: e.target.value }))
                  }
                  placeholder="proteina"
                  className="fx-neo-input rounded-xl px-3 py-2 text-sm outline-none"
                />
                <input
                  value={manualDraft.carbs}
                  onChange={(e) =>
                    onSetManualDraft((prev) => ({ ...prev, carbs: e.target.value }))
                  }
                  placeholder="carbs"
                  className="fx-neo-input rounded-xl px-3 py-2 text-sm outline-none"
                />
                <input
                  value={manualDraft.fats}
                  onChange={(e) =>
                    onSetManualDraft((prev) => ({ ...prev, fats: e.target.value }))
                  }
                  placeholder="fats"
                  className="fx-neo-input rounded-xl px-3 py-2 text-sm outline-none"
                />
              </div>
              <button
                onClick={onAddManualMeal}
                className="fx-neo-btn fx-neo-btn-primary w-full rounded-xl py-2 text-sm font-black disabled:opacity-60"
                disabled={submittingMeal}
              >
                {submittingMeal ? 'Salvando...' : `Adicionar refeicao em ${selectedSession}`}
              </button>
            </>
          )}
        </div>
      )}

      {feedback && <p className="text-xs text-cyan-300">{feedback}</p>}
    </section>
  );
}
