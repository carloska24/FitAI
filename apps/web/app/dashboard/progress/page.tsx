'use client';

import { motion } from 'framer-motion';
import { Camera, TrendingUp, Calendar, Trophy, Share2 } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

const data = [
  { name: 'Week 1', weight: 84.0 },
  { name: 'Week 2', weight: 83.5 },
  { name: 'Week 3', weight: 83.2 },
  { name: 'Week 4', weight: 82.5 },
];

export default function ProgressPage() {
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  return (
    <motion.div 
      variants={container}
      initial="hidden"
      animate="show"
      className="max-w-md mx-auto space-y-6"
    >
      
      {/* HEADER INFO */}
      <div className="flex items-center justify-between px-2">
        <h1 className="text-2xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            EVOLUTION
        </h1>
        <button className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
            <Share2 className="w-5 h-5 text-blue-400" />
        </button>
      </div>

      {/* A. WEIGHT TRACKER */}
      <motion.div variants={item} className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-sm">
         <div className="flex justify-between items-end mb-4">
             <div>
                 <div className="text-gray-400 text-xs font-bold uppercase tracking-wider">Current Weight</div>
                 <div className="text-3xl font-black">82.5 <span className="text-sm font-normal text-gray-500">kg</span></div>
             </div>
             <div className="text-green-400 text-sm font-bold flex items-center gap-1 bg-green-500/10 px-2 py-1 rounded-lg">
                 <TrendingUp className="w-4 h-4" /> -1.5kg
             </div>
         </div>
         
         <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                    <XAxis dataKey="name" hide />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#111', border: 'none', borderRadius: '8px' }}
                        itemStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="weight" stroke="#60a5fa" strokeWidth={3} dot={{r: 4, fill: '#60a5fa'}} />
                </LineChart>
            </ResponsiveContainer>
         </div>
      </motion.div>

      {/* B. PHOTOS COMPARISON */}
      <motion.div variants={item} className="relative w-full h-64 rounded-[2rem] bg-black border border-white/10 overflow-hidden group">
          <div className="absolute inset-0 flex">
              <div className="w-1/2 h-full bg-[url('https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1470&auto=format&fit=crop')] bg-cover bg-center opacity-60" />
              <div className="w-1/2 h-full bg-[url('https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=1470&auto=format&fit=crop')] bg-cover bg-center opacity-80 border-l border-white/20" />
          </div>
          
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/30">
                  <div className="w-1 h-4 bg-white rounded-full" />
              </div>
          </div>

          <div className="absolute bottom-4 left-0 w-full flex justify-between px-6 z-10 text-xs font-bold tracking-widest uppercase">
              <span>Before</span>
              <span>After</span>
          </div>

           <button className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 backdrop-blur-md transition-colors z-20">
              <Camera className="w-5 h-5" />
           </button>
      </motion.div>

      {/* C. WEEKLY ADHERENCE */}
      <motion.div variants={item} className="bg-white/5 border border-white/10 rounded-3xl p-5 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
              <div className="text-gray-400 text-xs font-bold uppercase tracking-wider">Consistency</div>
              <div className="text-sm font-black text-purple-400">85%</div>
          </div>
          
          <div className="flex justify-between">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                      <span className="text-[10px] text-gray-500 font-bold">{day}</span>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center border border-white/5 ${
                          i < 4 ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/50' : 
                          i === 4 ? 'bg-white/10 text-gray-400' : 'bg-transparent text-gray-600 border-dashed border-gray-700'
                      }`}>
                          {i < 4 && <Check className="w-4 h-4" />}
                      </div>
                  </div>
              ))}
          </div>
      </motion.div>

    </motion.div>
  );
}

function Check({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    )
}
