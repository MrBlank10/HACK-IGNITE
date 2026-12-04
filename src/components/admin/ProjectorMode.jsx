import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Maximize2, Minimize2, Trophy, Terminal, Radio, Zap, ArrowUp, ArrowDown, Minus, Play, Pause } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export default function ProjectorMode({ 
  participants = [], 
  competitionStatus = 'RUNNING',
  onSimulatePulse,
  onClose 
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoPulse, setAutoPulse] = useState(false);
  const [clock, setClock] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!autoPulse || !onSimulatePulse) return;
    const pulseTimer = setInterval(() => {
      onSimulatePulse();
    }, 2800);
    return () => clearInterval(pulseTimer);
  }, [autoPulse, onSimulatePulse]);

  const toggleFullscreen = () => {
    soundEngine.playBlip();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  const sorted = [...participants].sort((a, b) => b.score - a.score);
  const top10 = sorted.slice(0, 10);
  const top3 = sorted.slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 bg-blackout-bg text-terminal-green flex items-center justify-center p-2 sm:p-4 select-none overflow-hidden font-mono pixel-transition">
      {/* CRT Scanline & Vignette Effect Overlays */}
      <div className="crt-overlay fixed inset-0 z-40 pointer-events-none" />
      <div className="crt-vignette fixed inset-0 z-40 pointer-events-none" />

      {/* 16:9 Stage Container */}
      <div className="relative z-50 w-full h-full max-w-[1920px] lg:aspect-video lg:max-h-full mx-auto flex flex-col justify-between overflow-hidden">
        {/* Projector Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-terminal-green/40 pb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-terminal-green bg-blackout-card flex items-center justify-center shadow-terminal-glow flex-shrink-0">
              <Terminal className="w-4 h-4 sm:w-5 sm:h-5 text-terminal-green animate-pulse" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-pixel text-xs sm:text-base xl:text-xl text-terminal-green text-glow tracking-wider truncate">
                  HACK-IGNITE // 4K PROJECTOR FEED
                </h1>
                <span className={`px-2 py-0.5 text-[9px] font-pixel flex-shrink-0 ${
                  competitionStatus === 'RUNNING' ? 'bg-terminal-green text-blackout-bg font-bold animate-pulse' :
                  'bg-yellow-400 text-blackout-bg font-bold'
                }`}>
                  {competitionStatus}
                </span>
              </div>
              <div className="text-[10px] sm:text-xs text-terminal-dimGreen tracking-widest font-mono truncate">
                16:9 AUDITORIUM TELEMETRY • LIVE SCOREBOARD
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {onSimulatePulse && (
              <button
                onClick={() => {
                  soundEngine.playBlip();
                  setAutoPulse(p => !p);
                }}
                className={`px-2.5 py-1.5 border text-[10px] font-pixel flex items-center gap-1 transition-all ${
                  autoPulse
                    ? 'bg-terminal-green text-blackout-bg border-terminal-green font-bold shadow-terminal-glow'
                    : 'border-terminal-dimGreen text-terminal-green hover:border-terminal-green'
                }`}
                title="Toggle Live Simulated Score Updates"
              >
                {autoPulse ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                <span>{autoPulse ? 'LIVE SIM: ON' : 'LIVE SIM'}</span>
              </button>
            )}
            <div className="hidden sm:block font-pixel text-[11px] text-terminal-green px-2.5 py-1.5 bg-blackout-card border border-terminal-green/30">
              {clock}
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-1.5 sm:p-2 border border-terminal-green hover:bg-terminal-green/10 text-terminal-green shadow-terminal-glow transition-all"
              title="Toggle 16:9 Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>
            <button
              onClick={() => {
                soundEngine.playBlip();
                onClose();
              }}
              className="px-2.5 py-1.5 sm:py-2 border border-zinc-700 hover:border-terminal-red text-zinc-400 hover:text-terminal-red text-[11px] font-mono"
            >
              EXIT
            </button>
          </div>
        </header>

        {/* Main 16:9 Stage Area */}
        <main className="flex-1 my-2 sm:my-3 grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 items-stretch min-h-0 overflow-hidden">
          {/* Left Column: Cyber Podium (Top 3) */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-blackout-card border-2 border-terminal-green/30 p-3 sm:p-4 shadow-terminal-glow-lg min-h-0 overflow-hidden">
            <div className="flex-1 flex flex-col justify-between min-h-0">
              <div className="flex items-center gap-2 pb-1.5 border-b border-blackout-border text-xs font-mono text-terminal-dimGreen">
                <Trophy className="w-4 h-4 text-terminal-green flex-shrink-0" />
                <span className="font-pixel text-[10px] sm:text-[11px] text-terminal-green text-glow truncate">
                  ARENA PODIUM // TOP COMBATANTS
                </span>
              </div>

              {/* Podium Visual */}
              <div className="grid grid-cols-3 gap-1.5 sm:gap-2 items-end pt-3 pb-1 text-center my-auto">
                {/* 2nd Place */}
                <div className="flex flex-col items-center overflow-hidden w-full px-1">
                  <span className="font-pixel text-[9px] xl:text-xs text-zinc-300 truncate w-full mb-1 block" title={top3[1]?.nickname}>
                    {top3[1]?.nickname || 'DHONI7'}
                  </span>
                  <span className="font-pixel text-[11px] xl:text-xs text-terminal-green mb-1.5">
                    {top3[1]?.score || 1690}
                  </span>
                  <div className="w-full h-24 xl:h-32 bg-blackout-surface border-t-2 border-l-2 border-r-2 border-zinc-400 flex flex-col justify-between p-1.5">
                    <span className="font-pixel text-xs xl:text-sm text-zinc-400">#2</span>
                    <span className="text-[8px] xl:text-[9px] text-zinc-500 font-pixel">SILVER</span>
                  </div>
                </div>

                {/* 1st Place (Center / Tallest) */}
                <div className="flex flex-col items-center overflow-hidden w-full px-1">
                  <Trophy className="w-5 h-5 xl:w-6 xl:h-6 text-yellow-400 mb-1 animate-bounce" />
                  <span className="font-pixel text-[10px] xl:text-xs text-yellow-400 font-bold truncate w-full mb-1 text-glow block" title={top3[0]?.nickname}>
                    {top3[0]?.nickname || 'CHITTI'}
                  </span>
                  <span className="font-pixel text-xs xl:text-sm text-terminal-green mb-1.5 text-glow">
                    {top3[0]?.score || 1840}
                  </span>
                  <div className="w-full h-32 xl:h-44 bg-terminal-green/15 border-t-2 border-l-2 border-r-2 border-terminal-green flex flex-col justify-between p-1.5 shadow-terminal-glow">
                    <span className="font-pixel text-base xl:text-lg text-yellow-400 font-bold">#1</span>
                    <span className="text-[8px] xl:text-[9px] text-terminal-green font-pixel font-bold">LEADER</span>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="flex flex-col items-center overflow-hidden w-full px-1">
                  <span className="font-pixel text-[9px] xl:text-xs text-amber-600 truncate w-full mb-1 block" title={top3[2]?.nickname}>
                    {top3[2]?.nickname || 'VADIVELU'}
                  </span>
                  <span className="font-pixel text-[11px] xl:text-xs text-terminal-green mb-1.5">
                    {top3[2]?.score || 1580}
                  </span>
                  <div className="w-full h-20 xl:h-24 bg-blackout-surface border-t-2 border-l-2 border-r-2 border-amber-700 flex flex-col justify-between p-1.5">
                    <span className="font-pixel text-xs xl:text-sm text-amber-600">#3</span>
                    <span className="text-[8px] xl:text-[9px] text-amber-700 font-pixel">BRONZE</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Arena Stats Box */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-blackout-border text-center text-xs flex-shrink-0">
              <div className="p-2 bg-blackout-surface border border-blackout-border">
                <div className="text-[9px] text-zinc-500 font-mono">ONLINE COMBATANTS</div>
                <div className="font-pixel text-sm xl:text-base text-terminal-green">{participants.length}</div>
              </div>
              <div className="p-2 bg-blackout-surface border border-blackout-border">
                <div className="text-[9px] text-zinc-500 font-mono">SPEED BONUS</div>
                <div className="font-pixel text-sm xl:text-base text-terminal-green">+50 PTS</div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Ranked Wall (Top 10 with Layout Animations) */}
          <div className="lg:col-span-7 flex flex-col bg-blackout-card border-2 border-terminal-green/30 p-2.5 sm:p-3.5 shadow-terminal-glow-lg min-h-0 overflow-hidden">
            <div className="flex items-center justify-between pb-1.5 border-b border-blackout-border text-xs font-mono text-terminal-dimGreen mb-1.5 flex-shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Zap className="w-4 h-4 text-terminal-green flex-shrink-0" />
                <span className="font-pixel text-[10px] sm:text-[11px] text-terminal-green text-glow truncate">
                  LIVE ARENA LEADERBOARD // TOP 10
                </span>
              </div>
              <span className="text-[9px] text-zinc-500 font-pixel flex-shrink-0">SYNCED @ 200MS</span>
            </div>

            {/* Dynamic Animated List - fits all 10 rows at 1366x768 & 1920x1080 */}
            <div className="flex-1 min-h-0 overflow-y-auto flex flex-col justify-between gap-1 pr-0.5">
              <AnimatePresence>
                {top10.map((item, index) => {
                  const isDq = item.strikes >= 3 || item.status === 'DISQUALIFIED';
                  const delta = item.rankDelta || 0;
                  return (
                    <motion.div
                      key={item.id || item.nickname}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ type: "spring", stiffness: 350, damping: 26 }}
                      className={`flex items-center justify-between px-2.5 py-1.5 2xl:py-2 border text-xs font-mono transition-colors ${
                        index === 0
                          ? 'bg-terminal-green/20 border-terminal-green shadow-terminal-glow'
                          : isDq
                            ? 'bg-terminal-red/10 border-terminal-red/50 text-terminal-red'
                            : 'bg-blackout-surface border-blackout-border'
                      }`}
                    >
                      {/* Rank Badge, Delta & Name */}
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                        <span className={`w-7 font-pixel text-[10px] sm:text-xs text-center flex-shrink-0 ${
                          index === 0 ? 'text-yellow-400 font-bold' :
                          index === 1 ? 'text-zinc-300 font-bold' :
                          index === 2 ? 'text-amber-600 font-bold' :
                          'text-zinc-500'
                        }`}>
                          #{index + 1}
                        </span>

                        <span className="w-4 flex items-center justify-center flex-shrink-0">
                          {delta > 0 ? (
                            <ArrowUp className="w-3 h-3 text-terminal-green" />
                          ) : delta < 0 ? (
                            <ArrowDown className="w-3 h-3 text-terminal-red" />
                          ) : (
                            <Minus className="w-2.5 h-2.5 text-zinc-700" />
                          )}
                        </span>

                        <div className="min-w-0 flex-1 flex items-center gap-2">
                          <span className="font-semibold text-terminal-green tracking-wider text-xs xl:text-sm truncate" title={item.nickname}>
                            {item.nickname}
                          </span>
                          {isDq && (
                            <span className="px-1 py-0.5 bg-terminal-red text-blackout-bg font-pixel text-[8px] flex-shrink-0">
                              DQ
                            </span>
                          )}
                          <span className="hidden xl:inline text-[10px] text-zinc-500 flex-shrink-0">
                            Q{item.currentQuestion}/15 • {item.accuracy || 85}%
                          </span>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="text-right flex-shrink-0 pl-2 flex items-baseline gap-1">
                        <span className="font-pixel text-xs xl:text-sm text-terminal-green text-glow">
                          {item.score}
                        </span>
                        <span className="text-[9px] text-zinc-500">PTS</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </main>

        {/* Bottom Live Ticker Tape */}
        <footer className="border-t-2 border-terminal-green/40 pt-1.5 flex items-center gap-3 overflow-hidden text-xs font-mono flex-shrink-0">
          <div className="flex items-center gap-1.5 bg-terminal-green text-blackout-bg px-2 py-0.5 font-pixel text-[9px] font-bold flex-shrink-0">
            <Radio className="w-3 h-3 animate-pulse" />
            <span>LIVE TICKER</span>
          </div>
          <div className="flex gap-8 text-terminal-dimGreen whitespace-nowrap overflow-x-auto no-scrollbar text-[11px]">
            <span>• @THALA_FINISHER_07 answered Q15 (+146 pts)</span>
            <span>• @CHITTI_RELOADED entered Final Boss Round</span>
            <span>• @ANNIYAN_SPLIT incurred Strike 2/3 (Tab-Switch Warning)</span>
            <span>• @ROHIT_PULL_SHOT scored speed bonus +48 pts</span>
            <span>• @DEV_IN_THE_DARK Disqualified (3 Strikes Enforced)</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
