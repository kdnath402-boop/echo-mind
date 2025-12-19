
import React from 'react';
import { Reminder } from '../types';
import { Trash2, Mic, MessageSquare, Clock, CheckCircle2 } from 'lucide-react';

interface ReminderListProps {
  reminders: Reminder[];
  onDelete: (id: string) => void;
}

const ReminderList: React.FC<ReminderListProps> = ({ reminders, onDelete }) => {
  const pending = reminders.filter(r => r.status === 'pending').sort((a, b) => a.scheduledTime - b.scheduledTime);
  const completed = reminders.filter(r => r.status === 'completed').slice(0, 5);

  return (
    <div className="flex flex-col p-4 gap-6">
      <div className="space-y-3">
        {pending.length === 0 ? (
          <div className="py-8 px-4 text-center border-2 border-dashed border-slate-800 rounded-2xl">
            <Clock size={24} className="mx-auto text-slate-700 mb-2" />
            <p className="text-xs text-slate-500 italic">No pending tasks</p>
          </div>
        ) : (
          pending.map(reminder => (
            <div 
              key={reminder.id} 
              className="group p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:bg-slate-800 hover:border-slate-600 transition-all"
            >
              <div className="flex justify-between items-start mb-2">
                <div className={`p-1.5 rounded-lg ${reminder.type === 'voice' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}>
                  {reminder.type === 'voice' ? <Mic size={14} /> : <MessageSquare size={14} />}
                </div>
                <button 
                  onClick={() => onDelete(reminder.id)}
                  className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="text-sm font-medium text-slate-200 line-clamp-2 mb-2 leading-relaxed">
                {reminder.text}
              </p>
              <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                <Clock size={10} />
                {new Date(reminder.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                <span className="mx-1">•</span>
                {new Date(reminder.scheduledTime).toLocaleDateString([], { month: 'short', day: 'numeric' })}
              </div>
            </div>
          ))
        )}
      </div>

      {completed.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-[10px] uppercase tracking-widest text-slate-500 font-bold px-1">Recently Completed</h3>
          {completed.map(reminder => (
            <div key={reminder.id} className="p-3 bg-slate-800/20 border border-slate-800/50 rounded-xl opacity-60 flex items-center gap-3">
              <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 truncate">{reminder.text}</p>
                <span className="text-[10px] text-slate-600">Finished</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReminderList;
