'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Play, TrendingUp, TimerReset, Pause, SkipForward, CircleCheck } from 'lucide-react';
import { getJson, postJson } from '../../../lib/api';

type MuscleExercise = {
  id: string;
  name: string;
  doneSets: number;
  totalSets: number;
  lastPerformance: string;
  target: string;
  previous: string;
};

type MuscleTodayResponse = {
  sessionName: string;
  focus: string;
  doneSets: number;
  totalSets: number;
  exercises: MuscleExercise[];
};

export default function MusclePage() {
  const fallbackExercises = useMemo(
    () => [
      {
        id: 'bench-press',
        name: 'Supino Reto',
        doneSets: 3,
        totalSets: 4,
        lastPerformance: '80kg x 8',
        target: '4x6-8 @ 82.5kg',
        previous: '80kg x 8 / 8 / 7 / 6',
      },
      {
        id: 'shoulder-press',
        name: 'Desenvolvimento',
        doneSets: 1,
        totalSets: 3,
        lastPerformance: '26kg x 10',
        target: '3x8-10 @ 28kg',
        previous: '26kg x 10 / 9 / 8',
      },
      {
        id: 'incline-db',
        name: 'Supino Inclinado',
        doneSets: 0,
        totalSets: 3,
        lastPerformance: '32kg x 9',
        target: '3x8-10 @ 34kg',
        previous: '32kg x 9 / 8 / 8',
      },
    ],
    []
  );

  const [sessionName, setSessionName] = useState('PUSH DAY');
  const [focus, setFocus] = useState('peito, ombro e triceps');
  const [doneSets, setDoneSets] = useState(6);
  const [totalSets, setTotalSets] = useState(10);
  const [exercises, setExercises] = useState<MuscleExercise[]>(fallbackExercises);
  const [activeExerciseId, setActiveExerciseId] = useState(fallbackExercises[0].id);
  const [loggingSet, setLoggingSet] = useState(false);
  const [setDrafts, setSetDrafts] = useState<Record<number, { kg: string; reps: string }>>({
    1: { kg: '80', reps: '8' },
    2: { kg: '80', reps: '8' },
    3: { kg: '80', reps: '8' },
  });
  const [restSeconds, setRestSeconds] = useState(72);
  const [restPaused, setRestPaused] = useState(true);
  const [activeTab, setActiveTab] = useState<'Sessao' | 'Recuperacao' | 'Historico'>('Sessao');
  const [feedback, setFeedback] = useState('');

  async function loadWorkout() {
    try {
      const data = await getJson<MuscleTodayResponse>('/workouts/today');
      if (data.exercises?.length) {
        setSessionName(data.sessionName);
        setFocus(data.focus);
        setDoneSets(data.doneSets);
        setTotalSets(data.totalSets);
        setExercises(data.exercises);
        setActiveExerciseId((current) =>
          data.exercises.some((exercise) => exercise.id === current)
            ? current
            : data.exercises[0].id
        );
      }
    } catch {
      // keep fallback data when API fails
    }
  }

  useEffect(() => {
    loadWorkout();
  }, []);

  useEffect(() => {
    const raw = activeExercise?.lastPerformance ?? '';
    const kgMatch = raw.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
    const repsMatch = raw.match(/x\s*(\d+)/i);
    const kg = kgMatch ? kgMatch[1].replace(',', '.') : '80';
    const reps = repsMatch ? repsMatch[1] : '8';
    setSetDrafts({
      1: { kg, reps },
      2: { kg, reps },
      3: { kg, reps },
    });
  }, [activeExerciseId]);

  useEffect(() => {
    if (restPaused || restSeconds <= 0) return;
    const timer = setInterval(() => {
      setRestSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [restPaused, restSeconds]);

  async function handleSaveSet(setNumber: number) {
    if (!activeExercise || loggingSet) return;
    const current = setDrafts[setNumber];
    const load = Number(current.kg);
    const reps = Number(current.reps);
    if (!Number.isFinite(load) || !Number.isFinite(reps) || load <= 0 || reps <= 0) {
      setFeedback('Preencha kg e reps validos.');
      return;
    }
    setLoggingSet(true);
    setFeedback('');
    try {
      await postJson('/workouts/log-set', {
        exerciseId: activeExercise.id,
        load,
        reps,
      });
      await loadWorkout();
      setRestSeconds(120);
      setRestPaused(false);
      setFeedback(`Set ${setNumber} salvo com sucesso.`);
    } catch {
      const performance = `${load}kg x ${reps}`;
      const canIncrementExercise = activeExercise.doneSets < activeExercise.totalSets;
      setExercises((prev) =>
        prev.map((exercise) => {
          if (exercise.id !== activeExercise.id) return exercise;
          return {
            ...exercise,
            doneSets: canIncrementExercise ? Math.min(exercise.totalSets, exercise.doneSets + 1) : exercise.doneSets,
            lastPerformance: performance,
            previous: `${performance} / ${exercise.previous}`,
          };
        })
      );
      setDoneSets((prev) => (canIncrementExercise ? Math.min(totalSets, prev + 1) : prev));
      setRestSeconds(120);
      setRestPaused(false);
      setFeedback('Set salvo localmente. Faca login para sincronizar no app.');
    } finally {
      setLoggingSet(false);
    }
  }

  const activeExercise =
    exercises.find((exercise) => exercise.id === activeExerciseId) ?? exercises[0];

  const item = {
    hidden: { y: 16, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <motion.div initial="hidden" animate="show" className="max-w-md mx-auto space-y-4 pb-24">
      <div className="flex items-center justify-between px-1">
        <h1 className="text-2xl font-black italic tracking-tighter">MUSCLE</h1>
        <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-bold text-red-300">
          {sessionName}
        </span>
      </div>

      <motion.section
        variants={item}
        className="rounded-3xl border border-white/10 bg-linear-to-br from-red-900/40 to-black p-5 backdrop-blur-sm"
      >
        <div className="mb-4">
          <span className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold tracking-wider text-white">
            HYPERTROPHY
          </span>
          <h2 className="mt-3 text-3xl font-black leading-none">{sessionName}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-gray-300">
            <TrendingUp className="h-3.5 w-3.5 text-red-400" />
            Foco: {focus}
          </p>
        </div>
        <div className="mb-4 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-red-500"
            style={{ width: `${Math.max(8, Math.min(100, (doneSets / Math.max(totalSets, 1)) * 100))}%` }}
          />
        </div>
        <p className="mb-4 text-xs text-gray-400">
          Progresso da sessao: {doneSets}/{totalSets} sets
        </p>
        <button
          onClick={() => {
            setActiveTab('Sessao');
            setRestPaused(false);
            setFeedback('Sessao retomada.');
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 font-black text-black transition hover:scale-[1.01]"
        >
          <Play className="h-5 w-5 fill-current" />
          RETOMAR SESSAO
        </button>
      </motion.section>

      <motion.section variants={item} className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300">
            Exercicio de hoje
          </h3>
          <span className="text-xs text-gray-500">arraste para o lado</span>
        </div>
        <div className="flex snap-x gap-3 overflow-x-auto pb-2">
          {exercises.map((exercise) => {
            const isActive = exercise.id === activeExerciseId;
            return (
              <button
                key={exercise.id}
                type="button"
                onClick={() => setActiveExerciseId(exercise.id)}
                className={`min-w-[220px] snap-start rounded-2xl border p-4 text-left transition ${
                  isActive
                    ? 'border-red-500/50 bg-red-500/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                }`}
              >
                <p className="text-base font-bold">{exercise.name}</p>
                <p className="mt-1 text-xs text-gray-400">
                  {exercise.doneSets}/{exercise.totalSets} sets
                </p>
                <p className="mt-3 text-xs text-gray-300">Ultimo: {exercise.lastPerformance}</p>
              </button>
            );
          })}
        </div>
      </motion.section>

      {activeTab === 'Sessao' && (
        <motion.section variants={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <h3 className="text-lg font-black">{activeExercise.name}</h3>
          <p className="mt-1 text-sm text-gray-300">Meta hoje: {activeExercise.target}</p>
          <p className="mt-1 text-xs text-gray-400">Ultimo treino: {activeExercise.previous}</p>

          <div className="mt-4 space-y-2">
            {[1, 2, 3].map((setNumber) => (
              <div
                key={setNumber}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2"
              >
                <span className="text-sm font-semibold text-gray-300">Set {setNumber}</span>
                <div className="flex items-center gap-2 text-xs">
                  <input
                    value={setDrafts[setNumber]?.kg ?? ''}
                    onChange={(e) =>
                      setSetDrafts((prev) => ({
                        ...prev,
                        [setNumber]: { ...prev[setNumber], kg: e.target.value },
                      }))
                    }
                    className="w-16 rounded-lg bg-white/10 px-2 py-1 text-center text-gray-200 outline-none"
                    placeholder="kg"
                  />
                  <input
                    value={setDrafts[setNumber]?.reps ?? ''}
                    onChange={(e) =>
                      setSetDrafts((prev) => ({
                        ...prev,
                        [setNumber]: { ...prev[setNumber], reps: e.target.value },
                      }))
                    }
                    className="w-14 rounded-lg bg-white/10 px-2 py-1 text-center text-gray-200 outline-none"
                    placeholder="reps"
                  />
                  <button
                    onClick={() => handleSaveSet(setNumber)}
                    disabled={loggingSet}
                    className="rounded-lg bg-emerald-500/20 px-2 py-1 font-semibold text-emerald-300 disabled:opacity-60"
                  >
                    salvar
                  </button>
                </div>
              </div>
            ))}
          </div>
          {feedback && <p className="mt-3 text-xs text-cyan-300">{feedback}</p>}
        </motion.section>
      )}

      {activeTab === 'Recuperacao' && (
        <motion.section variants={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <h3 className="text-lg font-black">Recuperacao muscular</h3>
          <div className="mt-4 space-y-3">
            {[
              { name: 'Peito', value: 35, color: 'bg-red-500' },
              { name: 'Ombro', value: 55, color: 'bg-yellow-500' },
              { name: 'Triceps', value: 78, color: 'bg-green-500' },
            ].map((itemProgress) => (
              <div key={itemProgress.name}>
                <div className="mb-1 flex justify-between text-xs text-gray-300">
                  <span>{itemProgress.name}</span>
                  <span>{itemProgress.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className={`h-full ${itemProgress.color}`} style={{ width: `${itemProgress.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {activeTab === 'Historico' && (
        <motion.section variants={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <h3 className="text-lg font-black">Historico rapido</h3>
          <div className="mt-4 space-y-2">
            {exercises.map((exercise) => (
              <div key={exercise.id} className="rounded-xl border border-white/10 bg-black/30 p-3">
                <p className="text-sm font-semibold">{exercise.name}</p>
                <p className="text-xs text-gray-400">Ultimo: {exercise.lastPerformance}</p>
              </div>
            ))}
          </div>
        </motion.section>
      )}

      <motion.section
        variants={item}
        className="flex items-center justify-between rounded-2xl border border-blue-500/30 bg-blue-500/10 p-4"
      >
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-blue-200">
            <TimerReset className="h-4 w-4" />
            Descanso automatico
          </p>
          <p className="mt-1 text-xl font-black text-white">
            {Math.floor(restSeconds / 60)}:{String(restSeconds % 60).padStart(2, '0')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRestPaused((prev) => !prev)}
            className="rounded-full border border-white/20 p-2 text-gray-200 hover:bg-white/10"
          >
            <Pause className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setRestSeconds(0);
              setRestPaused(true);
            }}
            className="rounded-full border border-white/20 p-2 text-gray-200 hover:bg-white/10"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
      </motion.section>

      <motion.section variants={item} className="grid grid-cols-3 gap-2">
        {['Sessao', 'Recuperacao', 'Historico'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as 'Sessao' | 'Recuperacao' | 'Historico')}
            className={`rounded-xl border px-3 py-2 text-xs font-bold uppercase tracking-wider ${
              activeTab === tab
                ? 'border-red-500/40 bg-red-500/15 text-red-200'
                : 'border-white/10 bg-white/5 text-gray-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </motion.section>

      <div className="sticky bottom-2 z-20">
        <button
          onClick={() => handleSaveSet(1)}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-500 py-4 text-sm font-black text-black shadow-lg shadow-red-900/30 disabled:opacity-60"
          disabled={loggingSet}
        >
          <CircleCheck className="h-5 w-5" />
          {loggingSet ? 'REGISTRANDO...' : '+ REGISTRAR SET (RAPIDO)'}
        </button>
      </div>

    </motion.div>
  );
}
