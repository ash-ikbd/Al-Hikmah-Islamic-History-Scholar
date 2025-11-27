import React, { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, Volume2, XCircle, Settings2, Check, AlertTriangle } from 'lucide-react';
import { LiveManager } from '../services/liveManager';

const VOICES = [
  { id: 'Zephyr', name: 'Zephyr', gender: 'Female', desc: 'Calm & Steady' },
  { id: 'Puck', name: 'Puck', gender: 'Male', desc: 'Energetic' },
  { id: 'Charon', name: 'Charon', gender: 'Male', desc: 'Deep & Resonant' },
  { id: 'Kore', name: 'Kore', gender: 'Female', desc: 'Soft & Gentle' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'Male', desc: 'Strong & Bold' },
];

const LANGUAGES = [
  { id: 'English', name: 'English' },
  { id: 'Arabic', name: 'Arabic' },
  { id: 'Urdu', name: 'Urdu' },
  { id: 'Bengali', name: 'Bengali' },
  { id: 'Turkish', name: 'Turkish' },
  { id: 'Indonesian', name: 'Indonesian' },
];

const STYLES = [
    { id: 'Conversational', name: 'Conversational', desc: 'Warm and natural' },
    { id: 'Concise', name: 'Concise', desc: 'Brief and direct' },
    { id: 'Detailed', name: 'Detailed', desc: 'Academic explanations' },
];

const STORAGE_KEY = 'al_hikmah_live_settings_v1';

const LiveMode: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [inputVol, setInputVol] = useState(0);
  const [outputVol, setOutputVol] = useState(0);
  
  // Settings with persistence
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [selectedStyle, setSelectedStyle] = useState('Conversational');
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const liveManager = useRef<LiveManager | null>(null);

  // Load settings on mount
  useEffect(() => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.voice) setSelectedVoice(parsed.voice);
            if (parsed.language) setSelectedLanguage(parsed.language);
            if (parsed.style) setSelectedStyle(parsed.style);
        }
    } catch (e) {
        console.warn("Failed to load live settings", e);
    }
  }, []);

  // Save settings on change
  useEffect(() => {
    const settings = {
        voice: selectedVoice,
        language: selectedLanguage,
        style: selectedStyle
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [selectedVoice, selectedLanguage, selectedStyle]);

  useEffect(() => {
    return () => {
      if (liveManager.current) {
        liveManager.current.disconnect();
      }
    };
  }, []);

  const toggleConnection = async () => {
    setErrorMsg(null);
    
    if (isConnected) {
      liveManager.current?.disconnect();
      setIsConnected(false);
    } else {
      setIsConnecting(true);
      try {
        liveManager.current = new LiveManager();
        liveManager.current.onInputVolume = (v) => setInputVol(Math.min(v * 2, 100));
        liveManager.current.onOutputVolume = (v) => setOutputVol(v);
        liveManager.current.onDisconnect = () => {
            setIsConnected(false);
            setIsConnecting(false);
        };
        
        await liveManager.current.connect({
            voiceName: selectedVoice,
            language: selectedLanguage,
            responseStyle: selectedStyle
        });
        setIsConnected(true);
      } catch (error: any) {
        console.error("Failed to connect live", error);
        const message = error.message || "Connection failed. Please check your network and try again.";
        setErrorMsg(message);
        
        if (liveManager.current) {
            try {
                liveManager.current.disconnect();
            } catch (e) { /* ignore */ }
            liveManager.current = null;
        }
        setIsConnected(false);
      } finally {
        setIsConnecting(false);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full bg-stone-900 text-white relative overflow-hidden rounded-[2.5rem]">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5 pointer-events-none"></div>
      <div className={`absolute inset-0 bg-gradient-to-b from-emerald-900/30 to-black/80 transition-opacity duration-1000 ${isConnected ? 'opacity-100' : 'opacity-0'}`}></div>

      <div className="z-10 text-center space-y-10 w-full max-w-2xl px-4 flex flex-col items-center">
        <div className="space-y-3">
            <h2 className="text-4xl md:text-5xl font-serif text-amber-50 drop-shadow-lg">Voice Conversation</h2>
            <p className="text-emerald-100/60 font-medium tracking-wide">
                Speak directly with the Scholar in real-time.
            </p>
        </div>

        {/* Visualizer Circle */}
        <div className="relative w-80 h-80 mx-auto flex items-center justify-center shrink-0">
            {/* AI Voice Ring (Output) - Amber/Gold */}
             <div 
                className={`absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/30 via-orange-400/20 to-yellow-300/10 blur-3xl transition-all duration-150 ease-out will-change-transform mix-blend-screen`}
                style={{ 
                    transform: isConnected ? `scale(${1 + outputVol / 50})` : 'scale(0.8)', 
                    opacity: isConnected ? 0.6 + (outputVol / 200) : 0 
                }}
            />
            
            {/* User Voice Ring (Input) - Emerald/Green */}
            <div 
                className={`absolute inset-8 rounded-full bg-gradient-to-bl from-emerald-500/30 via-teal-400/20 to-cyan-300/10 blur-2xl transition-all duration-100 ease-out will-change-transform mix-blend-screen`}
                style={{ 
                    transform: isConnected ? `scale(${0.9 + inputVol / 70})` : 'scale(0.8)', 
                    opacity: isConnected ? 0.5 + (inputVol / 200) : 0 
                }}
            />

            {/* Connecting/Idle Pulse */}
            {isConnecting && (
                 <div className="absolute inset-0 rounded-full border-[6px] border-stone-600/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
            )}
            
             {/* Connected Idle Orbit */}
            {isConnected && inputVol < 5 && outputVol < 5 && (
                <>
                   <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20 animate-[spin_10s_linear_infinite]" style={{ borderTopColor: 'rgba(16, 185, 129, 0.4)' }}></div>
                   <div className="absolute inset-6 rounded-full border-2 border-amber-500/20 animate-[spin_15s_linear_infinite_reverse]" style={{ borderBottomColor: 'rgba(245, 158, 11, 0.4)' }}></div>
                </>
            )}

            {/* Main Button */}
            <button
                onClick={toggleConnection}
                disabled={isConnecting}
                className={`relative z-20 w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl backdrop-blur-md border-[6px] group ${
                    isConnected 
                    ? 'bg-red-500/20 border-red-500/40 hover:bg-red-500/30 text-red-100 hover:scale-105' 
                    : isConnecting
                    ? 'bg-stone-800/50 border-stone-600 text-stone-400'
                    : 'bg-emerald-600/20 border-emerald-400/30 hover:bg-emerald-500/30 text-emerald-100 hover:border-emerald-400/60 hover:scale-105 hover:shadow-emerald-500/20'
                }`}
            >
                {isConnected ? <XCircle size={48} strokeWidth={2} /> : isConnecting ? <div className="animate-spin rounded-full h-12 w-12 border-4 border-stone-500 border-t-white"></div> : <Mic size={48} strokeWidth={2} className="group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all" />}
            </button>

            {/* Status Text */}
            <div className="absolute -bottom-20 w-full text-center flex flex-col items-center gap-2">
                <span className={`text-sm font-bold tracking-widest uppercase transition-colors duration-300 ${isConnected ? 'text-emerald-300' : 'text-stone-500'}`}>
                    {isConnected ? (outputVol > 10 ? 'Scholar Speaking...' : (inputVol > 10 ? 'Listening...' : 'Connected')) : isConnecting ? 'Establishing Connection...' : 'Tap to Start'}
                </span>
                {errorMsg && (
                    <div className="flex items-center gap-2 text-red-200 text-xs bg-red-900/60 px-4 py-2 rounded-full border border-red-500/30 max-w-xs mx-auto animate-in fade-in slide-in-from-bottom-2 backdrop-blur-sm">
                        <AlertTriangle size={14} className="flex-shrink-0" />
                        <span className="truncate">{errorMsg}</span>
                    </div>
                )}
            </div>
        </div>

        {/* Settings Panel (Only visible when NOT connected) */}
        {!isConnected && !isConnecting && (
            <div className="mt-12 pt-8 border-t border-white/5 w-full animate-in fade-in slide-in-from-bottom-8 duration-700 max-w-4xl px-8">
                <div className="flex items-center justify-center gap-2 mb-8 text-emerald-200/60">
                    <Settings2 size={18} />
                    <span className="text-sm font-bold uppercase tracking-widest">Conversation Settings</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-3 text-left bg-white/5 p-4 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                        <label className="text-xs text-stone-400 uppercase font-bold ml-1">Scholar Voice</label>
                        <div className="relative">
                            <select 
                                value={selectedVoice}
                                onChange={(e) => setSelectedVoice(e.target.value)}
                                className="w-full appearance-none bg-stone-900/50 border border-stone-700 text-stone-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors cursor-pointer"
                            >
                                {VOICES.map(v => (
                                    <option key={v.id} value={v.id}>{v.name} ({v.gender})</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3 text-left bg-white/5 p-4 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                        <label className="text-xs text-stone-400 uppercase font-bold ml-1">Language</label>
                        <div className="relative">
                            <select 
                                value={selectedLanguage}
                                onChange={(e) => setSelectedLanguage(e.target.value)}
                                className="w-full appearance-none bg-stone-900/50 border border-stone-700 text-stone-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors cursor-pointer"
                            >
                                {LANGUAGES.map(l => (
                                    <option key={l.id} value={l.name}>{l.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-3 text-left bg-white/5 p-4 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                        <label className="text-xs text-stone-400 uppercase font-bold ml-1">Response Style</label>
                        <div className="relative">
                            <select 
                                value={selectedStyle}
                                onChange={(e) => setSelectedStyle(e.target.value)}
                                className="w-full appearance-none bg-stone-900/50 border border-stone-700 text-stone-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors cursor-pointer"
                            >
                                {STYLES.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default LiveMode;