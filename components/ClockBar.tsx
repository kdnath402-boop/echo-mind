
import React, { useState } from 'react';
import { Timer, Plus, Minus, BellRing } from 'lucide-react';

interface ClockBarProps {
  onSetTimer: (minutes: number) => void;
  onCancel: () => void;
}

const ClockBar: React.FC<ClockBarProps> = ({ onSetTimer }) => {
  const [minutes, setMinutes] = useState(5);

  const adjustMinutes = (amount: number) => {
    setMinutes(prev => Math.max(1, prev + amount));
  };

  return (
    <div className="w-full max-w-lg bg-slate-900 border border-slate-800 shadow-2xl rounded-3xl md:rounded-[3rem] p-6 md:p-12 animate-in fade-in zoom-in-95 duration-500 flex flex-col items-center text-center">
      <div className="relative mb-8 md:mb-12">
        <div className="absolute -inset-8 md:-inset-10 bg-blue-500/10 blur-[60px] rounded-full"></div>
        <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-800 rounded-2xl md:rounded-3xl flex items-center justify-center relative z-10 border border-slate-700 shadow-xl">
          <Timer size={32} className="md:size-[48px] text-blue-500 animate-pulse" />
        </div>
      </div>

      <div className="space-y-2 md:space-y-4 mb-8 md:mb-16 w-full">
        <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">Quick Timer</h2>
        <p className="text-slate-500 text-xs md:text-sm max-w-xs mx-auto">
          Need a quick nudge? Set the time and I'll notify you.
        </p>
      </div>

      <div className="flex items-center gap-4 md:gap-8 mb-8 md:mb-16 select-none">
        <button 
          onClick={() => adjustMinutes(-1)}
          className="w-12 h-12 md:w-16 md:h-16 bg-slate-800 border border-slate-700 rounded-xl md:rounded-2xl flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-90"
        >
          <Minus size={20} strokeWidth={3} />
        </button>

        <div className="flex items-baseline gap-1 md:gap-2 min-w-[100px] md:min-w-[140px] justify-center">
          <span className="text-6xl md:text-8xl font-black text-white tabular-nums tracking-tighter">
            {minutes}
          </span>
          <span className="text-lg md:text-2xl font-black text-slate-600 uppercase">min</span>
        </div>

        <button 
          onClick={() => adjustMinutes(1)}
          className="w-12 h-12 md:w-16 md:h-16 bg-slate-800 border border-slate-700 rounded-xl md:rounded-2xl flex items-center justify-center text-slate-400 hover:text-white transition-all active:scale-90"
        >
          <Plus size={20} strokeWidth={3} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3 md:gap-4 w-full mb-8 md:mb-12">
        {[5, 15, 30].map(val => (
          <button
            key={val}
            onClick={() => setMinutes(val)}
            className={`py-3 md:py-4 rounded-xl md:rounded-2xl text-xs md:text-sm font-black transition-all border ${
              minutes === val 
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20' 
              : 'bg-slate-800/50 border-slate-700 text-slate-500 hover:text-slate-300'
            }`}
          >
            {val}m
          </button>
        ))}
      </div>

      <button
        onClick={() => onSetTimer(minutes)}
        className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 md:py-6 rounded-2xl md:rounded-3xl font-black text-lg md:text-xl tracking-tight transition-all active:scale-95 shadow-2xl shadow-blue-900/40 flex items-center justify-center gap-3 md:gap-4"
      >
        <BellRing size={24} />
        Set Alarm
      </button>
    </div>
  );
};

export default ClockBar;
