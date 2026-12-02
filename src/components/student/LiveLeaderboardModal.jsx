import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, X, ShieldAlert, Award, ArrowUp, ArrowDown } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function LiveLeaderboardModal({ 
  participants = [], 
  currentUser, 
  onClose 
}) {
  const sorted = [...participants].sort((a, b) => b.score - a.score);
  const userRank = sorted.findIndex(p => p.nickname === currentUser?.nickname) + 1;

  return (
    <div className="fixed inset-0 z-50 bg-blackout-bg/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="max-w-2xl w-full max-h-[85vh] flex flex-col"
      >
        <TerminalBox 
          title="LIVE TELEMETRY // SCOREBOARD" 
          badge="TOP COMBATANTS"
          className="flex-1 flex flex-col overflow-hidden shadow-terminal-glow-lg"
        >
          {/* Header & Close */}
          <div className="flex items-center justify-between pb-3 border-b border-blackout-border mb-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-terminal-green" />
              <span className="text-xs font-mono text-zinc-300">
                REAL-TIME RANKINGS (REFRESH: 200ms)
              </span>
            </div>
            <button
              onClick={() => {
                soundEngine.playBlip();
                onClose();
              }}
              className="p-1 text-zinc-400 hover:text-terminal-green border border-blackout-border hover:border-terminal-green"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Current User Snapshot */}
          {currentUser && (
            <div className="mb-3 p-2.5 bg-terminal-green/10 border border-terminal-green flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[11px] text-terminal-green">
                  YOUR RANK: #{userRank > 0 ? userRank : '-'}
                </span>
                <span className="text-zinc-300">@{currentUser.nickname}</span>
              </div>
              <div className="font-pixel text-terminal-green text-glow">
                {currentUser.score || 0} PTS
              </div>
            </div>
          )}

          {/* Leaderboard Table */}
          <div className="overflow-y-auto flex-1 space-y-1.5 pr-1">
            {sorted.map((item, index) => {
              const isCurrent = item.nickname === currentUser?.nickname;
              const isTop3 = index < 3;
              const isDisqualified = item.strikes >= 3 || item.status === 'DISQUALIFIED';

              return (
                <motion.div
                  key={item.id || item.nickname}
                  layout
                  className={`flex items-center justify-between p-2.5 border text-xs font-mono transition-all ${
                    isCurrent 
                      ? 'bg-terminal-green/20 border-terminal-green shadow-terminal-glow' 
                      : isDisqualified
                        ? 'bg-terminal-red/10 border-terminal-red/40 opacity-60 text-terminal-red'
                        : 'bg-blackout-surface border-blackout-border text-zinc-300'
                  }`}
                >
                  {/* Rank & Nickname */}
                  <div className="flex items-center gap-3">
                    <span className={`w-6 text-center font-pixel text-[10px] ${
                      index === 0 ? 'text-yellow-400 font-bold' :
                      index === 1 ? 'text-zinc-300 font-bold' :
                      index === 2 ? 'text-amber-600 font-bold' :
                      'text-zinc-500'
                    }`}>
                      #{index + 1}
                    </span>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`font-semibold tracking-wider ${isCurrent ? 'text-terminal-green text-glow' : ''}`}>
                          {item.nickname}
                        </span>
                        {isDisqualified && (
                          <span className="text-[9px] px-1 py-0.5 bg-terminal-red text-blackout-bg font-pixel">
                            DISQUALIFIED
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-500">
                        Q{item.currentQuestion}/15 • {item.accuracy || 85}% Acc • {item.strikes} Strikes
                      </div>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <div className="font-pixel text-xs text-terminal-green text-glow">
                      {item.score}
                    </div>
                    <div className="text-[9px] text-zinc-500">PTS</div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-blackout-border mt-3 text-center">
            <button
              onClick={() => {
                soundEngine.playBlip();
                onClose();
              }}
              className="px-6 py-2 bg-terminal-green text-blackout-bg font-pixel text-xs font-bold hover:bg-terminal-green/90 shadow-terminal-glow"
            >
              RETURN TO ARENA
            </button>
          </div>
        </TerminalBox>
      </motion.div>
    </div>
  );
}
