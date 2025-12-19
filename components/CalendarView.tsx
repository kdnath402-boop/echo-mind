
import React, { useState } from 'react';
import { Calendar, Clock, BellRing, Type } from 'lucide-react';

interface CalendarViewProps {
  onSetReminder: (text: string, timestamp: number) => void;
  onCancel: () => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ onSetReminder }) => {
  const [text, setText] = useState('');
  const [dateStr, setDateStr] = useState('');
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text || !dateStr) return;
    const timestamp = new Date(dateStr).getTime();
    if (isNaN(timestamp)) return;
    onSetReminder(text, timestamp);
  };

  const isInvalid = !text.trim() || !dateStr || new Date(dateStr).getTime() < Date.now();

  return (
    <div className="w-full max-w-xl bg-slate-900 border border-slate-800 shadow-2xl rounded-3xl md:rounded-[3rem] p-6 md:p-12 animate-in fade-in zoom-in-95 duration-500 flex flex-col items-center">
      <div className="relative mb-6 md:mb-10">
        <div className="absolute -inset-8 md:-inset-10 bg-emerald-500/10 blur-[80px] rounded-full"></div>
        <div className="w-16 h-16 md:w-24 md:h-24 bg-slate-800 rounded-2xl md:rounded-3xl flex items-center justify-center relative z-10 border border-slate-700 shadow-xl">
          <Calendar size={32} className="md:size-[48px] text-emerald-500 animate-pulse" />
        </div>
      </div>

      <div className="space-y-2 md:space-y-4 mb-6 md:mb-10 w-full text-center">
        <h2 className="text-2xl md:text-4xl font-black text-white tracking-tight">Schedule</h2>
        <p className="text-slate-500 text-xs md:text-sm max-w-xs mx-auto">
          Tell me when to remind you.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-4 md:space-y-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Task Name</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              <Type size={18} />
            </div>
            <input
              type="text"
              required
              placeholder="What should I say?"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 pl-12 pr-6 py-4 md:py-5 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all placeholder:text-slate-600 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Date & Time</label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
              <Clock size={18} />
            </div>
            <input
              type="datetime-local"
              required
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-slate-100 pl-12 pr-6 py-4 md:py-5 rounded-2xl focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all [color-scheme:dark] text-sm appearance-none"
            />
          </div>
        </div>

        {dateStr && new Date(dateStr).getTime() < Date.now() && (
          <p className="text-red-400 text-[10px] font-bold text-center uppercase tracking-widest animate-pulse">
            Please pick a future date
          </p>
        )}

        <button
          type="submit"
          disabled={isInvalid}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 md:py-6 rounded-2xl md:rounded-3xl font-black text-lg md:text-xl tracking-tight transition-all active:scale-95 shadow-2xl shadow-emerald-900/40 flex items-center justify-center gap-3 md:gap-4 mt-4 md:mt-8"
        >
          <BellRing size={24} />
          Schedule
        </button>
      </form>
      
      <p className="mt-6 md:mt-8 text-[10px] text-slate-600 font-bold uppercase tracking-widest text-center">
        Notification will repeat until dismissed
      </p>
    </div>
  );
};

export default CalendarView;
