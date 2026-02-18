'use client';

import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const hideHeaderOnFitness = pathname.includes('/dashboard/fitness');

  return (
    <div className="min-h-screen bg-black text-white p-4 pb-20 overflow-x-hidden selection:bg-cyan-500/30">
      {/* Dynamic Background based on route */}
      <div className="fixed inset-0 z-0 pointer-events-none">
         <div className={`absolute top-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full blur-[120px] opacity-20 transition-colors duration-1000 ${
            pathname.includes('muscle') ? 'bg-red-600' : 
            pathname.includes('fitness') ? 'bg-green-500' :
            pathname.includes('progress') ? 'bg-blue-600' : 'bg-purple-600'
         }`} />
      </div>

      {/* Header */}
      {!hideHeaderOnFitness && (
        <header className="fixed top-0 left-0 w-full z-50 p-4 flex items-center justify-between bg-black/50 backdrop-blur-md border-b border-white/5">
          <Link href="/hub" className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">HUB</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-linear-to-tr from-gray-700 to-gray-900 border border-white/10" />
          </div>
        </header>
      )}

      {/* Main Content */}
      <motion.main
         initial={{ opacity: 0, x: 20 }}
         animate={{ opacity: 1, x: 0 }}
         transition={{ duration: 0.4 }}
         className={`relative z-10 ${hideHeaderOnFitness ? 'pt-0' : 'pt-20'}`}
      >
        {children}
      </motion.main>
    </div>
  );
}
