import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, ShieldAlert, Terminal, Eye } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export default function Header({ 
  role = 'STUDENT', 
  nickname = '', 
  strikes = 0, 
  onSimulateCheat,
  onOpenLeaderboard,
  onNavigate
}) {
  const [muted, setMuted] = useState(soundEngine.isMuted);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleToggleSound = () => {
    const isMuted = soundEngine.toggleMute();
    setMuted(isMuted);
    if (!isMuted) soundEngine.playBlip();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-blackout-bg/95 backdrop-blur border-b border-blackout-border px-3 py-2 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
        {/* Logo & Identity */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate && onNavigate('LOBBY')}>
          <div className="w-7 h-7 sm:w-8 sm:h-8 border border-terminal-green bg-blackout-surface flex items-center justify-center shadow-terminal-glow">
            <Terminal className="w-4 h-4 text-terminal-green animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-pixel text-xs sm:text-sm text-terminal-green tracking-wider text-glow">
                HACK-IGNITE
              </span>
              <span className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] bg-terminal-green/10 text-terminal-dimGreen border border-terminal-dimGreen/30 font-pixel">
                v2.4
              </span>
            </div>
            <div className="text-[10px] text-terminal-dimGreen/80 font-mono tracking-widest hidden xs:block">
              BLACKOUT TERMINAL // CARE
            </div>
          </div>
        </div>

        {/* Center: Live strikes (if student) or role indicator */}
        <div className="flex items-center gap-2 sm:gap-4">
          {role === 'STUDENT' && (
            <div className="flex items-center gap-1.5 bg-blackout-card border border-blackout-border px-2 py-1 rounded-sm text-xs">
              <span className="text-[10px] text-zinc-400 font-mono">STRIKES:</span>
              <div className="flex gap-1">
                {[1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={`w-2 h-2 rounded-full border transition-all ${
                      dot <= strikes 
                        ? 'bg-terminal-red border-terminal-red shadow-red-alert animate-ping' 
                        : 'bg-blackout-border border-zinc-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}

          {nickname && (
            <div className="hidden md:flex items-center gap-1.5 text-xs text-terminal-green font-mono">
              <span className="text-zinc-500">ID:</span>
              <span className="text-glow font-semibold">@{nickname}</span>
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Quick Leaderboard Trigger (Student) */}
          {onOpenLeaderboard && (
            <button
              onClick={() => {
                soundEngine.playBlip();
                onOpenLeaderboard();
              }}
              className="p-1.5 sm:px-2.5 sm:py-1 border border-terminal-dimGreen hover:border-terminal-green bg-blackout-card hover:bg-terminal-green/10 text-terminal-green text-xs font-mono flex items-center gap-1 transition-all"
              title="Live Scoreboard"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">RANKS</span>
            </button>
          )}

          {/* Simulate Tab Switch / Cheat Violation */}
          {onSimulateCheat && strikes < 3 && (
            <button
              onClick={() => {
                soundEngine.playStrikeAlarm();
                onSimulateCheat();
              }}
              className="p-1.5 sm:px-2 sm:py-1 border border-terminal-red/70 hover:border-terminal-red bg-terminal-red/10 text-terminal-red text-xs font-mono flex items-center gap-1 transition-all hover:box-glow-red"
              title="Simulate Tab Switch (Test Anti-Cheat)"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">TEST VIOLATION</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={handleToggleSound}
            className={`p-1.5 sm:p-2 border transition-colors ${
              muted 
                ? 'border-zinc-700 text-zinc-500 bg-blackout-surface' 
                : 'border-terminal-green text-terminal-green bg-blackout-card shadow-terminal-glow'
            }`}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-glow" />}
          </button>

          {/* Clock */}
          <div className="hidden lg:block font-mono text-xs text-terminal-dimGreen px-2 py-1 bg-blackout-surface border border-blackout-border">
            {time}
          </div>
        </div>
      </div>
    </header>
  );
}
