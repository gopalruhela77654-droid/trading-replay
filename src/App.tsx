/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronLeft, 
  ChevronRight, 
  Zap, 
  Settings, 
  BarChart3, 
  Clock, 
  TrendingUp,
  Layers,
  Search,
  LayoutDashboard,
  Bell,
  User,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import { ChartComponent } from './components/ChartComponent';
import { CandleData } from './types';
import { cn } from './lib/utils';

// Sample Data Generator
const generateHistoricalData = (count: number): CandleData[] => {
  const data: CandleData[] = [];
  let currentPrice = 150;
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - (count - i));
    
    const open = currentPrice + (Math.random() - 0.5) * 2;
    const high = open + Math.random() * 2;
    const low = open - Math.random() * 2;
    const close = low + Math.random() * (high - low);
    
    data.push({
      time: date.toISOString().split('T')[0],
      open,
      high,
      low,
      close
    });
    currentPrice = close;
  }
  return data;
};

const FULL_DATA = generateHistoricalData(300);

export default function App() {
  const [visibleData, setVisibleData] = useState<CandleData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // ms per candle
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setVisibleData(FULL_DATA.slice(0, currentIndex));
  }, [currentIndex]);

  const stepForward = useCallback(() => {
    setCurrentIndex(prev => {
      if (prev >= FULL_DATA.length) {
        setIsPlaying(false);
        return prev;
      }
      return prev + 1;
    });
  }, []);

  const stepBackward = useCallback(() => {
    setCurrentIndex(prev => Math.max(10, prev - 1));
  }, []);

  const reset = () => {
    setIsPlaying(false);
    setCurrentIndex(50);
  };

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(stepForward, playbackSpeed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, stepForward]);

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-slate-300 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-[#0a0a0c]/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-aura-purple flex items-center justify-center aura-glow">
              <Zap className="text-white fill-white w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg tracking-tight text-white">AURA ENGINE</span>
          </div>
          
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#" className="text-white border-b-2 border-aura-purple py-4">Dashboard</a>
            <a href="#" className="hover:text-white transition-colors">Markets</a>
            <a href="#" className="hover:text-white transition-colors">Portfolio</a>
            <a href="#" className="hover:text-white transition-colors">Strategy</a>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              className="bg-white/5 border border-white/10 rounded-full py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:border-aura-purple/50 w-64 transition-all"
            />
          </div>
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <Bell className="w-5 h-5" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-aura-purple rounded-full border-2 border-[#0a0a0c]" />
          </button>
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-aura-purple to-aura-blue p-[1px]">
            <div className="w-full h-full rounded-full bg-[#0a0a0c] flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-16 md:w-64 border-r border-white/5 flex flex-col bg-[#0a0a0c]">
          <div className="p-4 space-y-2">
            <SidebarItem icon={<LayoutDashboard className="w-5 h-5" />} label="Overview" active />
            <SidebarItem icon={<BarChart3 className="w-5 h-5" />} label="Analysis" />
            <SidebarItem icon={<TrendingUp className="w-5 h-5" />} label="Backtest" />
            <SidebarItem icon={<Layers className="w-5 h-5" />} label="Indicators" />
            <SidebarItem icon={<Activity className="w-5 h-5" />} label="Logs" />
          </div>
          
          <div className="mt-auto p-4 border-t border-white/5">
            <div className="bg-white/5 rounded-xl p-4 hidden md:block">
              <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">Engine Health</div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs">Latency</span>
                <span className="text-xs text-emerald-400">12ms</span>
              </div>
              <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-emerald-400" />
              </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <section className="flex-1 flex flex-col bg-[#050506]">
          {/* Chart Header */}
          <div className="h-14 border-b border-white/5 flex items-center justify-between px-6 bg-[#0a0a0c]/40">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="text-white font-bold">BTC/USDT</span>
                <span className="text-xs bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono">+2.45%</span>
              </div>
              <div className="h-4 w-[1px] bg-white/10" />
              <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                <span>O: <span className="text-slate-300">64,231.20</span></span>
                <span>H: <span className="text-slate-300">64,500.00</span></span>
                <span>L: <span className="text-slate-300">64,100.50</span></span>
                <span>C: <span className="text-slate-300">64,420.10</span></span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <button className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Chart Area */}
          <div className="flex-1 relative p-4">
            <div className="w-full h-full glass-panel rounded-2xl overflow-hidden relative">
              <ChartComponent data={visibleData} containerId="main-chart" />
              
              {/* Replay Overlay Info */}
              <div className="absolute top-6 left-6 pointer-events-none">
                <div className="bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-4 space-y-1">
                  <div className="flex items-center gap-2 text-aura-purple">
                    <Clock className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-widest">Replay Mode</span>
                  </div>
                  <div className="text-2xl font-display font-bold text-white">
                    {visibleData[visibleData.length - 1]?.time}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    CANDLE {currentIndex} / {FULL_DATA.length}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Replay Controls Bar */}
          <div className="h-24 border-t border-white/5 bg-[#0a0a0c] flex items-center justify-center px-8 gap-12">
            <div className="flex items-center gap-4">
              <button 
                onClick={reset}
                className="p-2 text-slate-500 hover:text-white transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
              <button 
                onClick={stepBackward}
                className="p-2 text-slate-400 hover:text-white transition-colors"
                title="Step Backward"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform aura-glow"
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black ml-1" />}
              </button>

              <button 
                onClick={stepForward}
                className="p-2 text-slate-400 hover:text-white transition-colors"
                title="Step Forward"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            <div className="h-10 w-[1px] bg-white/5" />

            <div className="flex flex-col gap-2 w-48">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <span>Playback Speed</span>
                <span className="text-aura-purple">{(2000 - playbackSpeed) / 100}x</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="1900" 
                step="100"
                value={2000 - playbackSpeed}
                onChange={(e) => setPlaybackSpeed(2000 - parseInt(e.target.value))}
                className="w-full accent-aura-purple h-1 bg-white/10 rounded-full appearance-none cursor-pointer"
              />
            </div>

            <div className="h-10 w-[1px] bg-white/5" />

            <div className="flex items-center gap-3">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-slate-500 uppercase">Progress</span>
                <span className="text-sm font-mono text-white">{Math.round((currentIndex / FULL_DATA.length) * 100)}%</span>
              </div>
              <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-linear-to-r from-aura-purple to-aura-blue transition-all duration-300"
                  style={{ width: `${(currentIndex / FULL_DATA.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={cn(
      "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group",
      active ? "bg-aura-purple/10 text-aura-purple" : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
    )}>
      <div className={cn(
        "transition-colors",
        active ? "text-aura-purple" : "group-hover:text-slate-200"
      )}>
        {icon}
      </div>
      <span className="text-sm font-medium hidden md:block">{label}</span>
    </button>
  );
}
