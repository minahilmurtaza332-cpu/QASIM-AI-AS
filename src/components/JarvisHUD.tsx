import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send, Terminal, Shield, Cpu, Activity, Zap, RefreshCw, Radio, Sparkles, Settings, Grid, Play, Square, Music } from 'lucide-react';
import { Message, SystemStats } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { musicSynth } from '../utils/musicSynth';

interface JarvisHUDProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  isListening: boolean;
  onToggleListening: () => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  ttsVoice: string;
  onChangeVoice: (voice: string) => void;
  voices: SpeechSynthesisVoice[];
  systemStats: SystemStats;
  onClearHistory: () => void;
}

export function JarvisHUD({
  messages,
  onSendMessage,
  isLoading,
  isListening,
  onToggleListening,
  autoSpeak,
  onToggleAutoSpeak,
  ttsVoice,
  onChangeVoice,
  voices,
  systemStats,
  onClearHistory,
}: JarvisHUDProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [activeTab, setActiveTab] = useState<'hud' | 'transcript' | 'diagnostics'>('hud');
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;
    onSendMessage(inputMessage);
    setInputMessage('');
  };

  const quickCommands = [
    "Run full system diagnostic",
    "What is the status of the defense grid?",
    "Explain quantum entanglement simply",
    "Give me today's tech briefing",
    "Activate protocol Mark VII"
  ];

  return (
    <div className="h-screen w-screen bg-[#05070a] text-[#c0d0d6] font-mono flex flex-col p-4 md:p-6 overflow-hidden relative selection:bg-[#00f2ff] selection:text-black">
      {/* Sci-fi background radial grid */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'radial-gradient(#00f2ff 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }} />
      <div className="absolute bottom-[-100px] left-[-100px] w-[500px] h-[500px] bg-[#00f2ff]/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Top Header */}
      <header className="flex justify-between items-center border-b border-[#00f2ff]/30 pb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-[#00f2ff] rounded-full shadow-[0_0_10px_#00f2ff] animate-pulse" />
          <span className="text-lg md:text-xl tracking-widest font-bold text-[#00f2ff]">
            J.A.R.V.I.S. <span className="text-xs font-normal opacity-50">V4.8.2</span>
          </span>
        </div>
        <div className="hidden sm:block text-center">
          <div className="text-[10px] opacity-50 uppercase tracking-tighter">Neural Link Established</div>
          <div className="text-xs font-semibold text-[#00f2ff]">MALIBU_CORE // SECURE_01</div>
        </div>
        <div className="flex gap-6 text-right items-center">
          <div>
            <div className="text-[10px] opacity-40 uppercase">Latency</div>
            <div className="text-xs text-[#00f2ff] font-semibold">{systemStats.latency}ms</div>
          </div>
          <div className="hidden md:block">
            <div className="text-[10px] opacity-40 uppercase">Uptime</div>
            <div className="text-xs text-[#00f2ff]">99.98%</div>
          </div>
          <button
            onClick={onToggleAutoSpeak}
            title={autoSpeak ? "Voice Output Active" : "Voice Output Muted"}
            className={`px-3 py-1 text-xs border rounded transition-all flex items-center gap-1.5 ${
              autoSpeak ? 'border-[#00f2ff] bg-[#00f2ff]/10 text-[#00f2ff]' : 'border-gray-700 bg-gray-900 text-gray-500'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{autoSpeak ? 'SPEECH ON' : 'MUTED'}</span>
          </button>
          <button
            onClick={onClearHistory}
            className="px-2.5 py-1 text-xs border border-red-500/40 bg-red-950/20 text-red-400 hover:bg-red-900/40 rounded transition-all"
            title="Purge Memory Buffer"
          >
            PURGE
          </button>
        </div>
      </header>

      {/* Navigation tabs for mobile / modular view */}
      <div className="flex md:hidden items-center justify-center gap-2 my-2 z-10">
        <button
          onClick={() => setActiveTab('hud')}
          className={`flex-1 py-1 text-xs border rounded ${activeTab === 'hud' ? 'bg-[#00f2ff] text-black font-bold border-[#00f2ff]' : 'border-[#00f2ff]/30 text-[#c0d0d6]'}`}
        >
          H.U.D.
        </button>
        <button
          onClick={() => setActiveTab('transcript')}
          className={`flex-1 py-1 text-xs border rounded ${activeTab === 'transcript' ? 'bg-[#00f2ff] text-black font-bold border-[#00f2ff]' : 'border-[#00f2ff]/30 text-[#c0d0d6]'}`}
        >
          Transcript
        </button>
        <button
          onClick={() => setActiveTab('diagnostics')}
          className={`flex-1 py-1 text-xs border rounded ${activeTab === 'diagnostics' ? 'bg-[#00f2ff] text-black font-bold border-[#00f2ff]' : 'border-[#00f2ff]/30 text-[#c0d0d6]'}`}
        >
          Diagnostics
        </button>
      </div>

      {/* Main Grid Layout */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 mt-4 relative z-10 overflow-hidden">
        
        {/* Left Sidebar */}
        <section className={`md:col-span-3 flex flex-col gap-4 overflow-y-auto ${activeTab !== 'diagnostics' && activeTab !== 'hud' && window.innerWidth < 768 ? 'hidden md:flex' : 'flex'}`}>
          
          {/* Audio Spectrum & Music Synthesizer Widget */}
          <div className="bg-[#0a0f18]/80 border border-[#00f2ff]/20 p-4 rounded-sm">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-[10px] uppercase tracking-widest text-[#00f2ff] flex items-center gap-1.5">
                <Music className="w-3 h-3" /> Audio Core & Music
              </h3>
              <span className="text-[9px] text-[#00f2ff] font-bold">
                {musicSynth.getIsPlaying() ? 'Playing' : 'Idle'}
              </span>
            </div>
            
            <div className="flex items-end gap-1 h-16 mb-3 bg-black/40 p-2 rounded border border-[#00f2ff]/10">
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[80%] animate-pulse' : 'h-[20%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[100%] animate-pulse' : 'h-[30%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[60%] animate-pulse' : 'h-[15%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[90%] animate-pulse' : 'h-[40%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[75%] animate-pulse' : 'h-[25%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[95%] animate-pulse' : 'h-[35%]'}`}></div>
              <div className={`flex-1 bg-[#00f2ff] ${musicSynth.getIsPlaying() ? 'h-[50%] animate-pulse' : 'h-[10%]'}`}></div>
            </div>

            {/* Controls */}
            <div className="space-y-1.5">
              <button
                onClick={() => musicSynth.togglePlay('cyber_synth')}
                className="w-full text-left text-[10px] bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 border border-[#00f2ff]/40 px-2 py-1.5 rounded text-[#00f2ff] flex items-center justify-between cursor-pointer"
              >
                <span>Cyber Synth Track</span>
                {musicSynth.getIsPlaying() && musicSynth.getCurrentTrack() === 'cyber_synth' ? <Square className="w-3 h-3 fill-red-500 text-red-500" /> : <Play className="w-3 h-3 fill-[#00f2ff]" />}
              </button>
              <button
                onClick={() => musicSynth.togglePlay('chill_ambient')}
                className="w-full text-left text-[10px] bg-[#00f2ff]/10 hover:bg-[#00f2ff]/20 border border-[#00f2ff]/40 px-2 py-1.5 rounded text-[#00f2ff] flex items-center justify-between cursor-pointer"
              >
                <span>Chill Ambient Track</span>
                {musicSynth.getIsPlaying() && musicSynth.getCurrentTrack() === 'chill_ambient' ? <Square className="w-3 h-3 fill-red-500 text-red-500" /> : <Play className="w-3 h-3 fill-[#00f2ff]" />}
              </button>
            </div>
          </div>
          
          {/* System Status Panel */}
          <div className="bg-[#0a0f18]/80 border border-[#00f2ff]/20 p-4 rounded-sm flex-1 flex flex-col justify-between">
            <div>
              <h3 className="text-[10px] uppercase tracking-widest text-[#00f2ff] mb-3">System Status</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] mb-1 uppercase"><span>Processor</span><span className="text-[#00f2ff]">{systemStats.cpuLoad}%</span></div>
                  <div className="h-1 bg-white/5"><div className="h-full bg-[#00f2ff] transition-all duration-500" style={{ width: `${systemStats.cpuLoad}%` }}></div></div>
                </div>
                <div>
                  <div className="flex justify-between text-[10px] mb-1 uppercase"><span>Memory</span><span className="text-[#00f2ff]">{systemStats.memoryUsage}%</span></div>
                  <div className="h-1 bg-white/5"><div className="h-full bg-[#00f2ff] transition-all duration-500" style={{ width: `${systemStats.memoryUsage}%` }}></div></div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 mt-4">
              <div className="text-[10px] opacity-40 uppercase mb-2">Active Modules</div>
              <div className="text-[11px] space-y-1.5">
                <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#00f2ff] rounded-full shadow-[0_0_5px_#00f2ff]"></div> Voice_Synth.bin</div>
                <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-[#00f2ff] rounded-full shadow-[0_0_5px_#00f2ff]"></div> NLP_Parser_Main</div>
                <div className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_5px_#10b981]"></div> Gemini_Neural_Link</div>
              </div>
            </div>

            {/* Voice Select */}
            <div className="mt-4 pt-3 border-t border-white/5">
              <label className="text-[10px] uppercase text-[#00f2ff] block mb-1">Vocal Modulation</label>
              <select
                value={ttsVoice}
                onChange={(e) => onChangeVoice(e.target.value)}
                className="w-full bg-[#05070a] border border-[#00f2ff]/40 rounded p-1.5 text-[11px] text-[#00f2ff] focus:outline-none cursor-pointer"
              >
                {voices.length === 0 && <option value="">Default AI Voice</option>}
                {voices.map((v, idx) => (
                  <option key={idx} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Center Section: Core Arc Reactor Voice Interface */}
        <section className={`md:col-span-6 flex flex-col items-center justify-between relative bg-[#0a0f18]/60 border border-[#00f2ff]/20 p-6 rounded-sm overflow-hidden ${activeTab !== 'hud' && window.innerWidth < 768 ? 'hidden md:flex' : 'flex'}`}>
          <div className="w-full flex items-center justify-between text-[10px] uppercase opacity-60 pb-2 border-b border-[#00f2ff]/20">
            <span>Core Interface // Jarvis Voice AI</span>
            <span className={isListening ? 'text-red-400 animate-pulse font-bold' : isLoading ? 'text-amber-400 animate-pulse font-bold' : 'text-emerald-400'}>
              {isListening ? '● LISTENING...' : isLoading ? '● PROCESSING...' : '● STANDBY'}
            </span>
          </div>

          <div className="relative w-[280px] h-[280px] md:w-[340px] md:h-[340px] flex items-center justify-center my-auto">
            <div className="absolute inset-0 border-2 border-dashed border-[#00f2ff]/10 rounded-full animate-[spin_30s_linear_infinite]"></div>
            <div className="absolute inset-6 border border-[#00f2ff]/20 rounded-full animate-[spin_20s_linear_infinite_reverse]"></div>
            <div className="absolute inset-14 border-4 border-double border-[#00f2ff]/30 rounded-full"></div>
            
            <button
              onClick={onToggleListening}
              className={`w-40 h-40 md:w-48 md:h-48 rounded-full bg-gradient-to-tr from-[#00f2ff]/20 to-transparent flex items-center justify-center relative shadow-[0_0_60px_rgba(0,242,255,0.15)] transition-all duration-300 group cursor-pointer ${
                isListening ? 'ring-4 ring-red-500/80 shadow-[0_0_60px_rgba(239,68,68,0.5)]' : 'hover:scale-105'
              }`}
              title={isListening ? "Stop Listening" : "Activate Voice Command"}
            >
              <svg viewBox="0 0 100 100" className={`absolute inset-0 w-full h-full fill-none stroke-[#00f2ff] stroke-1 opacity-80 ${isListening ? 'stroke-red-400 animate-spin' : 'animate-[spin_12s_linear_infinite]'}`}>
                <circle cx="50" cy="50" r="45" strokeDasharray="10 5" />
                <circle cx="50" cy="50" r="35" strokeDasharray="1 4" />
                <path d="M30 50 Q 40 20, 50 50 T 70 50" strokeWidth="2" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_0_20px_#00f2ff] ${isListening ? 'bg-red-500 shadow-[0_0_25px_#ef4444]' : 'bg-[#00f2ff]'}`}>
                  {isListening ? <MicOff className="w-5 h-5 text-black" /> : <Mic className="w-5 h-5 text-black" />}
                </div>
              </div>
            </button>
          </div>

          <div className="text-center w-full mt-2">
            <div className="text-[#00f2ff] text-sm md:text-base font-light tracking-[0.2em] uppercase animate-pulse">
              {isListening ? "Listening to your voice, Sir..." : isLoading ? "Synthesizing response..." : "Awaiting Command"}
            </div>
            <div className="text-[10px] opacity-40 mt-1 uppercase tracking-widest italic">
              {isListening ? "Speak clearly into your microphone" : "Click Arc Reactor to speak or type below"}
            </div>

            {/* Latest message snippet */}
            {messages.length > 0 && (
              <div className="mt-3 p-3 bg-[#05070a]/90 border border-[#00f2ff]/30 rounded text-left max-h-28 overflow-y-auto text-xs">
                <div className="flex justify-between text-[9px] opacity-60 mb-1">
                  <span className="text-[#00f2ff] font-bold">{messages[messages.length - 1].role === 'user' ? 'SIR' : 'J.A.R.V.I.S.'}</span>
                  <span>{messages[messages.length - 1].timestamp}</span>
                </div>
                <p className="text-[#c0d0d6] leading-relaxed">{messages[messages.length - 1].content}</p>
              </div>
            )}
          </div>
        </section>

        {/* Right Sidebar: Transcript & Quick Directives */}
        <section className={`md:col-span-3 flex flex-col gap-4 overflow-hidden ${activeTab !== 'transcript' && activeTab !== 'hud' && window.innerWidth < 768 ? 'hidden md:flex' : 'flex'}`}>
          <div className="bg-[#0a0f18]/80 border border-[#00f2ff]/20 p-4 rounded-sm flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[10px] uppercase tracking-widest text-[#00f2ff]">Transcript</h3>
              <span className="text-[10px] opacity-50">{messages.length} msgs</span>
            </div>
            <div className="text-[11px] space-y-3 flex-1 overflow-y-auto pr-1">
              {messages.length === 0 ? (
                <div className="text-center opacity-40 py-8">No conversation logged yet, Sir.</div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`p-2 rounded border ${msg.role === 'user' ? 'bg-[#00f2ff]/5 border-[#00f2ff]/30 text-right' : 'bg-black/40 border-white/5'}`}>
                    <div className="text-[9px] opacity-50 mb-1 uppercase font-bold text-[#00f2ff]">
                      {msg.role === 'user' ? 'USER (SIR)' : 'JARVIS'}
                    </div>
                    <p className="text-[#c0d0d6] text-left leading-relaxed">{msg.content}</p>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Quick Directives */}
          <div className="bg-[#0a0f18]/80 border border-[#00f2ff]/20 p-3 rounded-sm">
            <h3 className="text-[10px] uppercase tracking-widest text-[#00f2ff] mb-2">Quick Directives</h3>
            <div className="grid grid-cols-1 gap-1.5 max-h-32 overflow-y-auto">
              {quickCommands.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => onSendMessage(cmd)}
                  disabled={isLoading}
                  className="text-left text-[11px] bg-[#05070a] hover:bg-[#00f2ff]/10 border border-[#00f2ff]/20 p-1.5 rounded text-[#00f2ff] truncate transition-colors"
                >
                  → {cmd}
                </button>
              ))}
            </div>
          </div>
        </section>

      </main>

      {/* Footer / Voice Control Bar */}
      <footer className="mt-auto flex items-center justify-between border-t border-[#00f2ff]/30 pt-4 relative z-10">
        <button
          onClick={onToggleListening}
          className={`bg-[#00f2ff] text-[#05070a] px-8 py-3 font-black uppercase text-xs tracking-widest hover:bg-white transition-colors flex items-center gap-3 cursor-pointer shadow-[0_0_15px_rgba(0,242,255,0.4)] ${isListening ? 'bg-red-500 text-white shadow-[0_0_20px_#ef4444]' : ''}`}
        >
          <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-white animate-ping' : 'bg-red-600 animate-ping'}`}></div>
          {isListening ? 'Listening...' : 'Activate Voice Input'}
        </button>

        <div className="flex-1 text-center px-4 hidden sm:block">
          <div className="text-[10px] uppercase opacity-40">
            {isListening ? 'Listening for your voice command...' : 'Click Voice Input or Arc Reactor to speak'}
          </div>
          <div className="text-xs text-[#00f2ff] font-semibold mt-0.5">J.A.R.V.I.S. Neural Voice Core Active</div>
        </div>

        <div className="flex gap-4">
          <div className="w-10 h-10 border border-[#00f2ff]/40 flex items-center justify-center hover:bg-[#00f2ff]/10 cursor-pointer text-xs" title="Diagnostics" onClick={() => setActiveTab('diagnostics')}>⚙</div>
          <div className="w-10 h-10 border border-[#00f2ff]/40 flex items-center justify-center hover:bg-[#00f2ff]/10 cursor-pointer text-xs" title="HUD View" onClick={() => setActiveTab('hud')}>⊞</div>
        </div>
      </footer>
    </div>
  );
}

