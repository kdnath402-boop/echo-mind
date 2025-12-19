
import React, { useEffect, useState, useRef } from 'react';
import { Reminder } from '../types';
import { Bell, X, Volume2, Check, MessageCircle, AlertCircle } from 'lucide-react';
import { generateTTS } from '../geminiService';

interface ReminderAlertProps {
  reminder: Reminder;
  onDismiss: () => void;
}

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

const ReminderAlert: React.FC<ReminderAlertProps> = ({ reminder, onDismiss }) => {
  const [isVoiceLoading, setIsVoiceLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);

  useEffect(() => {
    // Start the persistent reminder cycle
    handleStartPersistentReminder();

    return () => {
      // Clean up audio when component unmounts
      stopAudio();
    };
  }, [reminder]);

  const stopAudio = () => {
    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.stop();
      } catch (e) {
        // Source might already be stopped
      }
      sourceNodeRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleStartPersistentReminder = async () => {
    setIsVoiceLoading(true);
    try {
      // 1. Generate the voice clip (Mom/Partner tone)
      const base64Audio = await generateTTS(reminder.text);
      if (base64Audio) {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }
        
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') await ctx.resume();

        // 2. Decode and cache the buffer
        const buffer = await decodeAudioData(
          decode(base64Audio),
          ctx,
          24000,
          1
        );
        audioBufferRef.current = buffer;

        // 3. Play with looping
        playWithLoop();
      }
    } catch (err) {
      console.error("Failed to start nonstop reminder:", err);
    } finally {
      setIsVoiceLoading(false);
    }
  };

  const playWithLoop = () => {
    if (!audioContextRef.current || !audioBufferRef.current) return;
    
    stopAudio(); // Ensure no overlapping sources
    
    const ctx = audioContextRef.current;
    const source = ctx.createBufferSource();
    source.buffer = audioBufferRef.current;
    source.loop = true; // THIS MAKES IT NONSTOP
    
    // Add a slight delay between loops for natural feel if needed, 
    // but standard loop=true is usually most effective for "nonstop"
    
    source.connect(ctx.destination);
    source.start();
    sourceNodeRef.current = source;
    setIsPlaying(true);
  };

  const handleFullDismiss = () => {
    stopAudio();
    onDismiss();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-500">
      <div className="w-full max-w-md mx-4 bg-slate-900 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)] rounded-[2.5rem] overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-10 text-center flex flex-col items-center">
          
          {/* Animated Urgent Icon */}
          <div className="relative mb-8">
            <div className="absolute -inset-8 bg-red-500/20 blur-2xl rounded-full animate-pulse"></div>
            <div className={`w-24 h-24 rounded-full flex items-center justify-center relative z-10 border-4 ${
              reminder.type === 'voice' ? 'bg-amber-500/20 border-amber-500 text-amber-500' : 'bg-blue-500/20 border-blue-500 text-blue-500'
            }`}>
              {reminder.type === 'voice' ? (
                <Volume2 size={48} className="animate-[bounce_0.5s_infinite]" />
              ) : (
                <AlertCircle size={48} className="animate-[pulse_1s_infinite]" />
              )}
              
              {/* Ringing effect circles */}
              <span className="absolute inset-0 rounded-full border-2 border-current opacity-40 animate-[ping_1.5s_linear_infinite]"></span>
              <span className="absolute inset-0 rounded-full border-2 border-current opacity-20 animate-[ping_2s_linear_infinite] delay-700"></span>
            </div>
          </div>
          
          <div className="space-y-2 mb-8">
            <h2 className="text-xs font-black tracking-[0.2em] text-red-500 uppercase">Attention Required</h2>
            <h1 className="text-3xl font-extrabold text-white tracking-tight leading-none">Reminder Active</h1>
          </div>
          
          <div className="p-8 bg-slate-800/80 rounded-3xl border border-white/5 mb-10 w-full shadow-inner">
            <p className="text-xl text-slate-100 leading-relaxed font-semibold italic">
              "{reminder.text}"
            </p>
          </div>

          <div className="flex flex-col gap-4 w-full">
            <button
              onClick={handleFullDismiss}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-5 px-8 rounded-2xl font-black text-lg transition-all shadow-[0_10px_20px_rgba(37,99,235,0.3)] flex items-center justify-center gap-3 transform active:scale-95"
            >
              <Check size={24} strokeWidth={3} />
              I'M DOING IT NOW
            </button>
            
            <button
              onClick={handleFullDismiss}
              className="w-full bg-slate-800/50 hover:bg-slate-800 text-slate-400 py-4 px-6 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
            >
              <X size={18} />
              Stop Reminder
            </button>
          </div>

          <p className="mt-8 text-[10px] text-slate-600 font-bold uppercase tracking-widest">
            {isVoiceLoading ? "Fetching voice..." : isPlaying ? "Looping voice nonstop" : "Audio paused"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReminderAlert;
