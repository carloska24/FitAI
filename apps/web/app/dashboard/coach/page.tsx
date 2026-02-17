'use client';

import { MessageSquare, Sparkles } from 'lucide-react';

export default function CoachPage() {
  return (
    <div className="max-w-md mx-auto space-y-6">
      <header className="text-center space-y-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-500/20 border border-indigo-400/30">
          <MessageSquare className="w-7 h-7 text-indigo-300" />
        </div>
        <h1 className="text-3xl font-black tracking-tight text-indigo-300">AI COACH</h1>
        <p className="text-sm text-gray-400">Seu assistente de treino e dieta</p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-4">
        <div className="flex items-center gap-2 text-indigo-300">
          <Sparkles className="w-4 h-4" />
          <h2 className="font-semibold">MVP ativo</h2>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          Esta tela foi criada para fechar o fluxo de navegação do Hub.
          O próximo passo aqui e conectar o coach com dados reais do usuario.
        </p>
      </section>
    </div>
  );
}
