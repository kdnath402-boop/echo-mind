
import React, { useState, useRef, useEffect } from 'react';
import { Message } from '../types';
import { Send, User, Bot, Sparkles, Mic, MicOff, Loader2 } from 'lucide-react';

interface ChatBoxProps {
  messages: Message[];
  onSend: (text: string) => void;
  isLive: boolean;
  onToggleLive: () => void;
  isLoading?: boolean;
  inputTranscription?: string;
  outputTranscription?: string;
}

const ChatBox: React.FC<ChatBoxProps> = ({ 
  messages, 
  onSend, 
  isLive, 
  onToggleLive, 
  isLoading,
  inputTranscription,
  outputTranscription
}) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLive, isLoading, inputTranscription, outputTranscription]);

  return (
    <div className="flex flex-col h-full bg-slate-900">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth">
        {messages.length === 0 && !isLive && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-6 px-4">
            <div className="relative">
                <div className="absolute -inset-4 bg-blue-500/20 blur-xl rounded-full animate-pulse"></div>
                <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-800 rounded-3xl flex items-center justify-center relative z-10 border border-slate-700">
                  <Sparkles size={32} className="text-blue-400" />
                </div>
            </div>
            <div className="space-y-2">
                <h3 className="text-xl md:text-2xl font-bold text-white tracking-tight">How can I help you?</h3>
                <p className="max-w-xs text-slate-500 text-xs md:text-sm leading-relaxed mx-auto">
                  I'm EchoMind. Set a timer, schedule a task, or just talk to me. I'll make sure you stay on track.
                </p>
            </div>
          </div>
        )}

        {isLive && (
          <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in zoom-in-95 duration-500 px-4">
            <div className="relative">
                <div className="absolute -inset-12 bg-blue-500/10 blur-3xl rounded-full animate-pulse"></div>
                <div className="flex items-center gap-1 md:gap-1.5 h-12 md:h-16">
                   {[...Array(12)].map((_, i) => (
                       <div 
                        key={i} 
                        className="w-1.5 md:w-2 bg-blue-500 rounded-full animate-bounce"
                        style={{ height: `${20 + Math.random() * 80}%`, animationDelay: `${i * 0.1}s` }}
                       ></div>
                   ))}
                </div>
            </div>
            
            <div className="text-center space-y-4 max-w-md w-full">
                <h2 className="text-lg md:text-xl font-bold text-blue-400 tracking-wider uppercase">Voice Active</h2>
                
                <div className="space-y-3">
                  {inputTranscription && (
                    <div className="bg-slate-800/80 p-4 rounded-2xl border border-blue-500/30 text-left backdrop-blur-sm">
                      <span className="text-[10px] uppercase font-black text-blue-500 block mb-1">Hearing</span>
                      <p className="text-sm text-slate-200 italic leading-relaxed">"{inputTranscription}"</p>
                    </div>
                  )}
                  {outputTranscription && (
                    <div className="bg-blue-600/10 p-4 rounded-2xl border border-blue-500/30 text-left backdrop-blur-sm">
                      <span className="text-[10px] uppercase font-black text-blue-400 block mb-1">EchoMind</span>
                      <p className="text-sm text-slate-100 leading-relaxed">"{outputTranscription}"</p>
                    </div>
                  )}
                  {!inputTranscription && !outputTranscription && (
                    <p className="text-slate-500 text-xs md:text-sm italic animate-pulse">Listening to your voice...</p>
                  )}
                </div>
            </div>
          </div>
        )}
        
        {!isLive && messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[90%] md:max-w-[80%] gap-2 md:gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                msg.role === 'user' ? 'bg-blue-600' : 'bg-slate-800 border border-slate-700'
              }`}>
                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none shadow-lg shadow-blue-900/20' 
                  : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          </div>
        ))}

        {isLoading && !isLive && (
          <div className="flex justify-start">
            <div className="flex max-w-[80%] gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                <Bot size={14} />
              </div>
              <div className="p-4 rounded-2xl bg-slate-800 border border-slate-700 flex items-center gap-2 rounded-tl-none">
                <Loader2 size={14} className="animate-spin text-blue-500" />
                <span className="text-xs text-slate-500 italic">EchoMind is thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 md:p-6 bg-slate-900 border-t border-slate-800/50 sticky bottom-0">
        <div className="max-w-4xl mx-auto flex gap-2 md:gap-4 items-center">
          <button
            onClick={onToggleLive}
            className={`p-4 md:p-5 rounded-2xl transition-all shadow-lg flex items-center justify-center gap-3 font-bold ${
              isLive 
                ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' 
                : 'bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-500'
            }`}
            aria-label={isLive ? 'End Voice' : 'Start Voice'}
          >
            {isLive ? <MicOff size={20} /> : <Mic size={20} />}
            <span className="hidden lg:inline">{isLive ? 'Stop Session' : 'Voice Mode'}</span>
          </button>

          {!isLive && (
            <div className="flex-1 relative">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && input.trim() && !isLoading) {
                        onSend(input);
                        setInput('');
                      }
                    }}
                    placeholder="Ask me anything..."
                    className="w-full bg-slate-800/80 text-slate-100 pl-5 pr-12 py-4 md:py-5 rounded-2xl border border-slate-700 focus:ring-2 focus:ring-blue-500/50 outline-none backdrop-blur-sm transition-all text-sm"
                    disabled={isLoading}
                />
                <button
                    onClick={() => { if(input.trim() && !isLoading) { onSend(input); setInput(''); } }}
                    className="absolute right-2 top-2 bottom-2 px-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:bg-slate-700"
                    disabled={isLoading || !input.trim()}
                >
                    <Send size={18} />
                </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatBox;
