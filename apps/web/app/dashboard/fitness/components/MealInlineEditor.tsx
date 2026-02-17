'use client';

import { SlidersHorizontal } from 'lucide-react';

type EditingDraft = {
  name: string;
  kcal: string;
  protein: string;
  carbs: string;
  fats: string;
};

type MealInlineEditorProps = {
  editingMealId: string;
  editingDraft: EditingDraft;
  submittingMeal: boolean;
  onChange: (next: EditingDraft) => void;
  onSave: (mealId: string) => void;
  onCancel: () => void;
};

export function MealInlineEditor({
  editingMealId,
  editingDraft,
  submittingMeal,
  onChange,
  onSave,
  onCancel,
}: MealInlineEditorProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-cyan-400/30 bg-linear-to-br from-cyan-500/10 to-transparent p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-cyan-200">
          Editor da refeicao
        </h3>
        <SlidersHorizontal className="h-4 w-4 text-cyan-300" />
      </div>

      <input
        value={editingDraft.name}
        onChange={(e) => onChange({ ...editingDraft, name: e.target.value })}
        placeholder="Nome da refeicao"
        className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none"
      />

      <div className="grid grid-cols-2 gap-2">
        <input
          value={editingDraft.kcal}
          onChange={(e) => onChange({ ...editingDraft, kcal: e.target.value })}
          placeholder="kcal"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none"
        />
        <input
          value={editingDraft.protein}
          onChange={(e) => onChange({ ...editingDraft, protein: e.target.value })}
          placeholder="proteina"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none"
        />
        <input
          value={editingDraft.carbs}
          onChange={(e) => onChange({ ...editingDraft, carbs: e.target.value })}
          placeholder="carbs"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none"
        />
        <input
          value={editingDraft.fats}
          onChange={(e) => onChange({ ...editingDraft, fats: e.target.value })}
          placeholder="fats"
          className="rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => onSave(editingMealId)}
          className="rounded-xl bg-cyan-400 py-2 text-sm font-black text-black disabled:opacity-60"
          disabled={submittingMeal}
        >
          {submittingMeal ? 'Salvando...' : 'Salvar refeicao'}
        </button>
        <button
          onClick={onCancel}
          className="rounded-xl border border-white/20 py-2 text-sm font-semibold text-gray-300"
        >
          Cancelar
        </button>
      </div>
    </section>
  );
}
