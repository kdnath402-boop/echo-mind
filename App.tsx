
import React, { useState, useEffect, useRef } from 'react';
import { Reminder, Message } from './types';
import { GoogleGenAI, Modality } from '@google/genai';
import { 
  setReminderDeclaration, 
  decodeBase64, 
  decodeAudioData, 
  createPcmBlob 
} from './geminiLiveService';
import { chatWithAI } from './geminiService';
import Header from './components/Header';
import ChatBox from './components/ChatBox';
import ReminderList from './components/ReminderList';
import ReminderAlert from './components/ReminderAlert';
import ClockBar from './components/ClockBar';
import CalendarView from './components/CalendarView';
import { Bell, Timer as TimerIcon, Calendar as CalendarIcon, X, MessageSquare } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const App: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeReminder, setActiveReminder] = useState<Reminder | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeView, setActiveView] = useState<'chat' | 'timer' | 'calendar'>('chat');
  
  const [liveInputTranscription, setLiveInputTranscription] = useState('');
  const [liveOutputTranscription, setLiveOutputTranscription] = useState('');

  const liveSessionRef = useRef<any>(null);
  const audioContextInRef = useRef<AudioContext | null>(null);
  const audioContextOutRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  useEffect(() => {
    const savedReminders = localStorage.getItem('echomind_reminders');
    const savedMessages = localStorage.getItem('echomind_messages');
    if (savedReminders) setReminders(JSON.parse(savedReminders));
    if (savedMessages) setMessages(JSON.parse(savedMessages));
    
    if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('echomind_reminders', JSON.stringify(reminders));
    localStorage.setItem('echomind_messages', JSON.stringify(messages));
  }, [reminders, messages]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const due = reminders.find(r => r.status === 'pending' && r.scheduledTime <= now);
      if (due && !activeReminder) {
        setActiveReminder(due);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [reminders, activeReminder]);

  const handleManualTimer = (minutes: number) => {
    const newRem: Reminder = {
      id: Math.random().toString(36).substr(2, 9),
      text: `Manual Timer for ${minutes} minutes reached!`,
      scheduledTime: Date.now() + minutes * 60000,
      type: 'voice',
      status: 'pending'
    };
    setReminders(prev => [...prev, newRem]);
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: `Alright! I've set a manual timer for ${minutes} minutes.`,
      timestamp: Date.now()
    }]);
    setActiveView('chat');
  };

  const handleCalendarReminder = (text: string, timestamp: number) => {
    const newRem: Reminder = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      scheduledTime: timestamp,
      type: 'voice',
      status: 'pending'
    };
    setReminders(prev => [...prev, newRem]);
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: 'assistant',
      content: `Scheduled: "${text}" for ${new Date(timestamp).toLocaleString()}.`,
      timestamp: Date.now()
    }]);
    setActiveView('chat');
  };

  const toggleLiveSession = async () => {
    if (isLiveActive) {
      if (liveSessionRef.current) liveSessionRef.current.close();
      setIsLiveActive(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextInRef.current = new AudioContext({ sampleRate: 16000 });
      audioContextOutRef.current = new AudioContext({ sampleRate: 24000 });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        callbacks: {
          onopen: () => {
            setIsLiveActive(true);
            const source = audioContextInRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextInRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const pcmBlob = createPcmBlob(inputData);
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextInRef.current!.destination);
            sessionPromise.then(session => {
              session.sendRealtimeInput({ parts: [{ text: "Introduce yourself warmly as EchoMind." }] });
            });
          },
          onmessage: async (message) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextOutRef.current) {
              const ctx = audioContextOutRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeBase64(base64Audio), ctx);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              audioSourcesRef.current.add(source);
              source.onended = () => audioSourcesRef.current.delete(source);
            }
            if (message.serverContent?.inputTranscription) setLiveInputTranscription(prev => prev + message.serverContent!.inputTranscription!.text);
            if (message.serverContent?.outputTranscription) setLiveOutputTranscription(prev => prev + message.serverContent!.outputTranscription!.text);
            if (message.serverContent?.turnComplete) { setLiveInputTranscription(''); setLiveOutputTranscription(''); }
            if (message.toolCall) {
              for (const fc of message.toolCall.functionCalls) {
                if (fc.name === 'set_reminder') {
                  const { text, delayMinutes } = fc.args as any;
                  const newRem: Reminder = { id: Math.random().toString(36).substr(2, 9), text, scheduledTime: Date.now() + (delayMinutes || 1) * 60000, type: 'voice', status: 'pending' };
                  setReminders(prev => [...prev, newRem]);
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { result: "ok" } } }));
                }
              }
            }
            if (message.serverContent?.interrupted) { audioSourcesRef.current.forEach(s => s.stop()); audioSourcesRef.current.clear(); nextStartTimeRef.current = 0; }
          },
          onclose: () => setIsLiveActive(false),
          onerror: () => setIsLiveActive(false),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: "You are EchoMind, a warm AI companion. Help users set reminders.",
          tools: [{ functionDeclarations: [setReminderDeclaration] }]
        }
      });
      liveSessionRef.current = await sessionPromise;
    } catch (err) { console.error(err); }
  };

  const handleTextSend = async (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);
    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const response = await chatWithAI(text, history);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response.text || "I'm here for you.", timestamp: Date.now() }]);
    } catch (err) { console.error(err); } finally { setIsLoading(false); }
  };

  return (
    <div className="flex flex-col h-screen max-w-7xl mx-auto bg-slate-900 md:border-x md:border-slate-800 overflow-hidden">
      <Header onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
      
      <main className="flex flex-1 overflow-hidden relative pb-20 md:pb-0">
        <aside className={`
          fixed inset-y-0 left-0 z-[60] bg-slate-800 transition-all duration-300 transform 
          ${isSidebarOpen ? 'translate-x-0 w-80' : '-translate-x-full w-80 md:translate-x-0 md:w-0'}
          md:relative border-r border-slate-700/50 flex flex-col overflow-hidden
        `}>
          <div className="p-4 flex items-center justify-between border-b border-slate-700 md:hidden">
            <span className="font-bold text-white flex items-center gap-2"><Bell size={16}/> My Memories</span>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 text-slate-400 hover:text-white"><X size={20}/></button>
          </div>

          {/* Sidebar Content Wrapper to prevent layout shift when width is 0 */}
          <div className={`flex-1 flex flex-col transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            {/* Action Buttons: Visible only on Desktop Sidebar */}
            <div className={`hidden md:flex flex-col gap-2 p-4`}>
              <button
                onClick={() => setActiveView(activeView === 'timer' ? 'chat' : 'timer')}
                className={`w-full p-4 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all border ${activeView === 'timer' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              >
                <TimerIcon size={18} /> {activeView === 'timer' ? 'Back to Chat' : 'Manual Timer'}
              </button>
              <button
                onClick={() => setActiveView(activeView === 'calendar' ? 'chat' : 'calendar')}
                className={`w-full p-4 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all border ${activeView === 'calendar' ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              >
                <CalendarIcon size={18} /> {activeView === 'calendar' ? 'Back to Chat' : 'Schedule'}
              </button>
            </div>

            {/* Sidebar Section Title */}
            <div className="px-4 py-3 border-b border-slate-700/50 flex items-center justify-between">
              <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center gap-2">
                <Bell size={12} /> 
                <span>My Memories</span>
              </h2>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <ReminderList reminders={reminders} onDelete={(id) => setReminders(p => p.filter(r => r.id !== id))} />
            </div>
          </div>
        </aside>

        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-[55] md:hidden backdrop-blur-sm"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <section className="flex-1 flex flex-col bg-slate-900 relative">
          {activeView === 'chat' && (
            <ChatBox 
              messages={messages} onSend={handleTextSend} 
              isLive={isLiveActive} onToggleLive={toggleLiveSession}
              isLoading={isLoading}
              inputTranscription={liveInputTranscription}
              outputTranscription={liveOutputTranscription}
            />
          )}
          {activeView === 'timer' && (
            <div className="h-full flex items-center justify-center p-4 bg-slate-950/30 overflow-y-auto">
              <ClockBar onSetTimer={handleManualTimer} onCancel={() => setActiveView('chat')} />
            </div>
          )}
          {activeView === 'calendar' && (
            <div className="h-full flex items-center justify-center p-4 bg-slate-950/30 overflow-y-auto">
              <CalendarView onSetReminder={handleCalendarReminder} onCancel={() => setActiveView('chat')} />
            </div>
          )}
        </section>

        {/* Mobile Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-slate-900/90 backdrop-blur-xl border-t border-slate-800 md:hidden z-50 flex items-center justify-around px-4">
            <button 
                onClick={() => setActiveView('chat')}
                className={`flex flex-col items-center gap-1 ${activeView === 'chat' ? 'text-blue-500' : 'text-slate-500'}`}
            >
                <MessageSquare size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Chat</span>
            </button>
            <button 
                onClick={() => setActiveView('timer')}
                className={`flex flex-col items-center gap-1 ${activeView === 'timer' ? 'text-blue-500' : 'text-slate-500'}`}
            >
                <TimerIcon size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Timer</span>
            </button>
            <button 
                onClick={() => setActiveView('calendar')}
                className={`flex flex-col items-center gap-1 ${activeView === 'calendar' ? 'text-blue-500' : 'text-slate-500'}`}
            >
                <CalendarIcon size={24} />
                <span className="text-[10px] font-bold uppercase tracking-widest">Schedule</span>
            </button>
        </nav>

        {activeReminder && (
          <ReminderAlert 
            reminder={activeReminder} 
            onDismiss={() => {
              setReminders(prev => prev.map(r => r.id === activeReminder.id ? { ...r, status: 'completed' } : r));
              setActiveReminder(null);
            }} 
          />
        )}
      </main>
    </div>
  );
};

export default App;
