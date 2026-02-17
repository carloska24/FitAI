'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Pause, SkipBack, SkipForward, Timer, CheckCircle, Info, ChevronDown } from 'lucide-react';
import Link from 'next/link';

// Mock Data for the Workout
const workoutData = {
  title: "Push Hypertrophy A",
  exercises: [
    {
      id: 1,
      name: "Barbell Bench Press",
      target: "3 sets x 8-10 reps",
      lastSession: "100kg x 8 (RPE 9)",
      videoUrl: "https://www.youtube.com/watch?v=vcBig73ojpE", // Example video
      sets: [
        { id: 1, kg: 100, reps: 8, rpe: 9, status: 'completed' },
        { id: 2, kg: 100, reps: 7, rpe: 10, status: 'completed' },
        { id: 3, kg: '', reps: '', rpe: '', status: 'pending' },
      ]
    }
  ]
};

export default function WorkoutSessionPage() {
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [sets, setSets] = useState(workoutData.exercises[0].sets);
  const [restTimer, setRestTimer] = useState<number | null>(null);
  const [showVideo, setShowVideo] = useState(true);

  // Timer Logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (restTimer !== null && restTimer > 0) {
      interval = setInterval(() => setRestTimer((prev) => (prev ? prev - 1 : 0)), 1000);
    } else if (restTimer === 0) {
       // Timer finished (play sound/haptic here)
       setRestTimer(null);
    }
    return () => clearInterval(interval);
  }, [restTimer]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleCompleteSet = (id: number) => {
      setSets(prev => prev.map(s => s.id === id ? { ...s, status: 'completed' } : s));
      setRestTimer(120); // Auto-start 2min rest
  };

  const currentExercise = workoutData.exercises[currentExerciseIndex];
  const videoEmbedUrl = currentExercise.videoUrl.replace('watch?v=', 'embed/');

  return (
    <div className="min-h-screen bg-black text-white selection:bg-red-500/30">
      
      {/* 1. VIDEO HEADER (The "Coach") */}
      <div className="relative w-full h-[35vh] bg-neutral-900 border-b border-white/10 group">
         <iframe
            src={videoEmbedUrl}
            className="h-full w-full"
            title={currentExercise.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
         />
         
         {/* Overlay Info */}
         <div className="absolute top-4 left-4 z-10 flex gap-2">
            <Link href="/dashboard/muscle" className="p-2 bg-black/50 backdrop-blur-md rounded-full hover:bg-black/70 transition-colors">
                <ArrowLeft className="w-5 h-5" />
            </Link>
         </div>

         <div className="absolute bottom-4 left-4 right-4 z-10">
            <div className="bg-black/60 backdrop-blur-md p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-red-400 uppercase tracking-widest">Technique Cue</span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
                <p className="text-sm text-gray-200">Keep elbows at 45° to protect rotator cuff. Drive through heels.</p>
            </div>
         </div>
      </div>

      {/* 2. EXERCISE CONTROLS */}
      <div className="p-6 pb-32">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
              <div>
                  <h1 className="text-2xl font-black italic tracking-tighter uppercase">{currentExercise.name}</h1>
                  <p className="text-gray-400 text-sm mt-1">Last: {currentExercise.lastSession}</p>
              </div>
              <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold font-mono">
                  {currentExercise.target}
              </div>
          </div>

          {/* Sets Table */}
          <div className="space-y-3">
              <div className="grid grid-cols-12 gap-2 text-xs font-bold text-gray-500 uppercase tracking-wider text-center mb-2">
                  <div className="col-span-1">No</div>
                  <div className="col-span-3">KG</div>
                  <div className="col-span-3">Reps</div>
                  <div className="col-span-2">RPE</div>
                  <div className="col-span-3">Status</div>
              </div>

              {sets.map((set, i) => (
                  <motion.div 
                    key={set.id} 
                    initial={{ opacity: 0, y: 10 }} 
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`grid grid-cols-12 gap-2 items-center p-3 rounded-xl border ${
                        set.status === 'completed' ? 'bg-green-500/10 border-green-500/30' : 'bg-white/5 border-white/10'
                    }`}
                  >
                      <div className="col-span-1 text-center font-bold text-gray-400">{i + 1}</div>
                      
                      <div className="col-span-3">
                          <input 
                            type="number" 
                            defaultValue={set.kg} 
                            placeholder="kg"
                            className="w-full bg-black/30 text-center py-2 rounded-lg border border-white/10 focus:border-red-500 focus:outline-none font-bold"
                          />
                      </div>
                      
                      <div className="col-span-3">
                          <input 
                            type="number" 
                            defaultValue={set.reps} 
                            placeholder="reps"
                            className="w-full bg-black/30 text-center py-2 rounded-lg border border-white/10 focus:border-red-500 focus:outline-none font-bold"
                          />
                      </div>

                      <div className="col-span-2">
                          <input 
                            type="number" 
                            defaultValue={set.rpe} 
                            placeholder="-"
                            className="w-full bg-black/30 text-center py-2 rounded-lg border border-white/10 focus:border-red-500 focus:outline-none text-xs"
                          />
                      </div>

                      <div className="col-span-3 text-center">
                          {set.status === 'completed' ? (
                              <div className="flex justify-center text-green-500"><CheckCircle className="w-6 h-6 fill-current bg-black rounded-full" /></div>
                          ) : (
                              <button 
                                onClick={() => handleCompleteSet(set.id)}
                                className="w-full py-2 bg-white text-black font-bold rounded-lg text-xs hover:bg-gray-200"
                              >
                                  DONE
                              </button>
                          )}
                      </div>
                  </motion.div>
              ))}

              <button className="w-full py-3 mt-4 border border-dashed border-white/20 rounded-xl text-gray-400 hover:text-white hover:border-white/40 transition-colors text-sm font-bold uppercase tracking-widest">
                  + Add Set
              </button>
          </div>
      </div>

      {/* 3. FOOTER (Rest Timer & Nav) */}
      <div className="fixed bottom-0 left-0 w-full bg-black/80 backdrop-blur-xl border-t border-white/10 p-4 pb-6">
          <AnimatePresence mode="wait">
              {restTimer !== null ? (
                  <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    className="flex items-center justify-between bg-red-600 rounded-2xl p-4 shadow-lg shadow-red-900/40"
                  >
                      <div className="flex items-center gap-3">
                          <Timer className="w-6 h-6 animate-pulse" />
                          <div className="flex flex-col">
                              <span className="text-[10px] uppercase font-bold tracking-widest opacity-80">Resting</span>
                              <span className="text-2xl font-black font-mono leading-none">{formatTime(restTimer)}</span>
                          </div>
                      </div>
                      <button 
                        onClick={() => setRestTimer(null)}
                        className="px-4 py-2 bg-black/20 rounded-lg text-xs font-bold hover:bg-black/30"
                      >
                          SKIP
                      </button>
                  </motion.div>
              ) : (
                  <div className="flex gap-4">
                      <button className="flex-1 py-4 bg-white/10 rounded-2xl font-bold text-gray-400 flex items-center justify-center gap-2 hover:bg-white/20 transition-colors">
                          <SkipBack className="w-5 h-5" /> Prev
                      </button>
                      <button className="flex-[2] py-4 bg-white text-black rounded-2xl font-black flex items-center justify-center gap-2 hover:scale-[1.02] transition-transform shadow-xl shadow-white/10">
                          Next Exercise <SkipForward className="w-5 h-5" />
                      </button>
                  </div>
              )}
          </AnimatePresence>
      </div>

    </div>
  );
}
