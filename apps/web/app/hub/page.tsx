'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Zap, Target, Dumbbell, Activity, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function HubPage() {
  const router = useRouter();
  type Direction = 'up' | 'down' | 'left' | 'right';
  const [direction, setDirection] = useState<Direction | null>(null);

  // Configuration for each direction
  const zones = {
    up: { label: 'PROGRESSO', color: 'text-blue-400', icon: Target, path: '/dashboard/progress' },
    down: { label: 'AI COACH', color: 'text-indigo-400', icon: MessageSquare, path: '/dashboard/coach' },
    left: { label: 'MUSCLE', color: 'text-red-500', icon: Dumbbell, path: '/dashboard/muscle' },
    right: { label: 'FITNESS', color: 'text-green-400', icon: Activity, path: '/dashboard/fitness' },
  };

  const handleSwipe = (dragEndInfo: any) => {
    const { offset } = dragEndInfo;
    const threshold = 100;

    if (offset.y < -threshold) handleNavigate('up');
    else if (offset.y > threshold) handleNavigate('down');
    else if (offset.x < -threshold) handleNavigate('right');
    else if (offset.x > threshold) handleNavigate('left');
  };

  const handleNavigate = (dir: Direction) => {
    setDirection(dir);
    // Pequeno delay para a animação antes da navegação
    setTimeout(() => {
        router.push(zones[dir].path);
        setDirection(null);
    }, 500);
  };

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden text-white font-sans selection:bg-purple-500/30">
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
         <div className="absolute top-[-20%] left-[-10%] w-[70%] h-[70%] bg-purple-900/20 rounded-full blur-[100px] animate-pulse" />
         <div className="absolute bottom-[-20%] right-[-10%] w-[70%] h-[70%] bg-cyan-900/20 rounded-full blur-[100px] animate-pulse delay-1000" />
         <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
      </div>

      {/* Main Content / Draggable Area */}
      <motion.div 
        className="relative z-10 w-full h-full flex flex-col items-center justify-center cursor-grab active:cursor-grabbing"
        drag
        dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragEnd={(_, info) => handleSwipe(info)}
      >
        
        {/* CENTER HERO */}
        <motion.div 
            className="relative z-20 flex flex-col items-center justify-center"
            animate={{ scale: direction ? 0.8 : 1, opacity: direction ? 0 : 1 }}
        >
            <div className="relative mb-4 group">
                {/* Orb */}
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 blur-md animate-pulse group-hover:blur-xl transition-all duration-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Zap className="w-10 h-10 text-white fill-current" />
                </div>
            </div>
            
            <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-b from-white to-gray-500 bg-clip-text text-transparent">
                TREINE.AI
            </h1>
            <p className="text-xs text-gray-500 mt-2 tracking-[0.2em] font-medium">SWIPE TO NAVIGATE</p>
        </motion.div>


        {/* DIRECTIONAL INDICATORS */}
        
        {/* UP */}
        <div className="absolute top-10 flex flex-col items-center gap-1 opacity-50 animate-bounce">
            <ChevronUp className="w-6 h-6 text-gray-400" />
            <span className={`text-xs font-bold tracking-widest ${zones.up.color}`}>{zones.up.label}</span>
        </div>

        {/* DOWN */}
        <div className="absolute bottom-10 flex flex-col items-center gap-1 opacity-50 animate-bounce">
            <span className={`text-xs font-bold tracking-widest ${zones.down.color}`}>{zones.down.label}</span>
            <ChevronDown className="w-6 h-6 text-gray-400" />
        </div>

        {/* LEFT */}
        <div className="absolute left-6 flex flex-row items-center gap-2 opacity-50">
            <ChevronLeft className="w-6 h-6 text-gray-400 animate-pulse" />
            <span className={`text-xs font-bold tracking-widest -rotate-90 ${zones.left.color}`}>{zones.left.label}</span>
        </div>

        {/* RIGHT */}
        <div className="absolute right-6 flex flex-row items-center gap-2 opacity-50">
            <span className={`text-xs font-bold tracking-widest rotate-90 ${zones.right.color}`}>{zones.right.label}</span>
            <ChevronRight className="w-6 h-6 text-gray-400 animate-pulse" />
        </div>

      </motion.div>

      {/* Transition Overlay (Flash) */}
      <AnimatePresence>
        {direction && (
           <motion.div 
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             exit={{ opacity: 0 }}
             className="absolute inset-0 z-50 bg-black flex items-center justify-center pointer-events-none"
           >
               <motion.div
                 initial={{ scale: 0.5 }}
                 animate={{ scale: 1.5 }}
                 className={`text-4xl font-black ${zones[direction].color}`}
               >
                   {zones[direction].label}
               </motion.div>
           </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
