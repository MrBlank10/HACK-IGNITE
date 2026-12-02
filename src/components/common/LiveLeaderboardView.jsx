import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Zap, ArrowUp, ArrowDown, Minus, Monitor, ArrowLeft, Radio } from 'lucide-react';
import TerminalBox from './TerminalBox';
import RollingNumber from './RollingNumber';
import { soundEngine } from '../../utils/soundEngine';

export default function LiveLeaderboardView({
  participants = [],
  currentUser = null,
  isAdmin = false,
  onSimulatePulse,
  onOpenProjector,
  onBackToArena
}) {
  const sorted = [...participants].sort((a, b) => b.score - a.score);
  const userRank = currentUser ? sorted.findIndex(p => p.nickname === currentUser.nickname) + 1 : 0;

  return (
    <div className={`${isAdmin ? '' : 'max-w-5xl mx-auto p-3 sm:p-6'} space-y-4 pixel-transition`}>
      {/* Top Status & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-blackout-card border border-blackout-border p-3 sm:p-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Trophy className="w-5 h-5 text-terminal-green flex-shrink-0" />
          <div className="min-w-0">
            <h2 className="font-pixel text-xs sm:text-sm text-terminal-green text-glow truncate">
              LIVE ARENA LEADERBOARD
            </h2>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 font-mono">
              <Radio className="w-3 h-3 text-terminal-green animate-pulse flex-shrink-0" />
              <span className="truncate">SOCKET STREAM: /arena // {sorted.length} COMBATANTS</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSimulatePulse && (
            <button
              onClick={() => {
                soundEngine.playBlip();
                onSimulatePulse();
              }}
              className="px-3 py-1.5 border border-terminal-green/70 hover:border-terminal-green bg-terminal-green/10 text-terminal-green text-xs font-mono flex items-center gap-1.5 transition-all"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>SIMULATE SCORE PULSE</span>
            </button>
          )}
          {isAdmin && onOpenProjector && (
            <button
              onClick={() => {
                soundEngine.playBlip();
                onOpenProjector();
              }}
              className="px-3 py-1.5 bg-terminal-green text-blackout-bg font-pixel text-[10px] font-bold flex items-center gap-1.5 shadow-terminal-glow"
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>PROJECTOR VIEW</span>
            </button>
          )}
          {!isAdmin && onBackToArena && (
            <button
              onClick={() => {
                soundEngine.playBlip();
                onBackToArena();
              }}
              className="px-3 py-1.5 bg-terminal-green text-blackout-bg font-pixel text-[10px] font-bold flex items-center gap-1.5 shadow-terminal-glow"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>BACK TO ARENA</span>
            </button>
          )}
        </div>
      </div>

      {/* Student Personal Rank Banner */}
      {!isAdmin && currentUser && (
        <div className="p-3 bg-terminal-green/10 border border-terminal-green flex flex-wrap items-center justify-between gap-2 text-xs font-mono shadow-terminal-glow">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-pixel text-xs sm:text-sm text-terminal-green text-glow">
              RANK #{userRank > 0 ? userRank : '-'}
            </span>
            <span className="text-zinc-200 font-semibold truncate">@{currentUser.nickname}</span>
          </div>
          <div className="font-pixel text-xs sm:text-sm text-terminal-green text-glow">
            {sorted.find(p => p.nickname === currentUser.nickname)?.score ?? currentUser.score ?? 0} PTS
          </div>
        </div>
      )}

      {/* Ranked Leaderboard Table */}
      <TerminalBox title="REAL-TIME SCOREBOARD // RANKINGS" badge="LIVE SYNC">
        <div className="space-y-2">
          <AnimatePresence>
            {sorted.map((item, index) => {
              const isCurrent = currentUser && item.nickname === currentUser.nickname;
              const isDq = item.strikes >= 3 || item.status === 'DISQUALIFIED';
              const rankDelta = item.rankDelta || 0;

              return (
                <motion.div
                  key={item.id || item.nickname}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className={`flex items-center justify-between gap-2 p-2.5 sm:p-3 border text-xs font-mono transition-colors ${
                    isCurrent
                      ? 'bg-terminal-green/20 border-terminal-green shadow-terminal-glow'
                      : isDq
                        ? 'bg-terminal-red/10 border-terminal-red/40 text-terminal-red opacity-75'
                        : index === 0
                          ? 'bg-terminal-green/10 border-terminal-green/60'
                          : 'bg-blackout-surface border-blackout-border'
                  }`}
                >
                  {/* Rank, Delta & Combatant Handle */}
                  <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                    <span className={`w-7 sm:w-8 font-pixel text-[10px] sm:text-xs text-center flex-shrink-0 ${
                      index === 0 ? 'text-yellow-400 font-bold' :
                      index === 1 ? 'text-zinc-300 font-bold' :
                      index === 2 ? 'text-amber-600 font-bold' :
                      'text-zinc-500'
                    }`}>
                      #{index + 1}
                    </span>

                    {/* Rank Movement Indicator */}
                    <span className="w-6 flex items-center justify-center flex-shrink-0">
                      {rankDelta > 0 ? (
                        <span className="flex items-center text-[10px] text-terminal-green font-bold">
                          <ArrowUp className="w-3 h-3" />
                        </span>
                      ) : rankDelta < 0 ? (
                        <span className="flex items-center text-[10px] text-terminal-red font-bold">
                          <ArrowDown className="w-3 h-3" />
                        </span>
                      ) : (
                        <Minus className="w-3 h-3 text-zinc-600" />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`font-semibold tracking-wider truncate ${
                          isCurrent ? 'text-terminal-green text-glow' : isDq ? 'text-terminal-red' : 'text-zinc-100'
                        }`} title={item.nickname}>
                          {item.nickname}
                        </span>
                        {isDq && (
                          <span className="px-1 py-0.5 bg-terminal-red text-blackout-bg font-pixel text-[8px] flex-shrink-0">
                            DQ
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate">
                        Q{item.currentQuestion}/15 • {item.accuracy || 85}% Acc • {item.strikes} Strikes
                      </div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right flex-shrink-0 pl-2">
                    <div className="font-pixel text-xs sm:text-sm text-terminal-green text-glow whitespace-nowrap">
                      <RollingNumber value={item.score} duration={500} /> <span className="text-[9px] text-zinc-500">PTS</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </TerminalBox>
    </div>
  );
}
