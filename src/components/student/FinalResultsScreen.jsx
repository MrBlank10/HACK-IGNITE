import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Award, CheckCircle, Zap, Shield, RotateCcw } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function FinalResultsScreen({ 
  user, 
  userScore = 0, 
  totalAnswered = 15,
  participants = [],
  onViewLeaderboard,
  onPlayAgain 
}) {
  useEffect(() => {
    soundEngine.playSuccess();
  }, []);

  const top3 = participants.slice(0, 3);
  const accuracy = Math.min(100, Math.round((userScore / 1800) * 100));

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Celebration Header */}
      <div className="text-center space-y-3">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          className="w-20 h-20 mx-auto rounded-full bg-terminal-green/20 border-2 border-terminal-green flex items-center justify-center shadow-terminal-glow-lg"
        >
          <Trophy className="w-10 h-10 text-terminal-green text-glow" />
        </motion.div>

        <div>
          <div className="inline-block px-3 py-1 bg-blackout-card border border-terminal-green text-terminal-green text-xs font-mono mb-2 shadow-terminal-glow">
            COMPETITION CONCLUDED // HACK-IGNITE COMPLETE
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-terminal-green text-glow">
            CONGRATULATIONS, @{user?.nickname || 'HACKER'}!
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1">
            YOU HAVE CONQUERED ALL 15 CHALLENGES INCLUDING THE FINAL BOSS ROUND.
          </p>
        </div>
      </div>

      {/* Cyber Podium (Top 3) */}
      <TerminalBox title="ARENA VICTORY PODIUM // TOP 3 COMBATANTS" badge="HALL OF FAME">
        <div className="grid grid-cols-3 gap-1.5 sm:gap-4 items-end pt-4 pb-2 text-center font-mono">
          {/* 2nd Place */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="flex flex-col items-center overflow-hidden w-full px-1"
          >
            <span className="font-pixel text-[9px] sm:text-xs text-zinc-300 mb-1 truncate w-full block" title={top3[1]?.nickname}>
              {top3[1]?.nickname || 'RUNNER UP'}
            </span>
            <div className="font-pixel text-[10px] sm:text-xs text-terminal-green mb-2">
              {top3[1]?.score || 1690} PTS
            </div>
            <div className="w-full h-24 sm:h-32 bg-blackout-surface border-t-2 border-l-2 border-r-2 border-zinc-500 flex flex-col justify-between p-2">
              <span className="font-pixel text-sm text-zinc-400">#2</span>
              <span className="text-[9px] sm:text-[10px] text-zinc-500 font-pixel">SILVER</span>
            </div>
          </motion.div>

          {/* 1st Place (Center / Tallest - Winner Reveal) */}
          <motion.div
            initial={{ opacity: 0, y: 32, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.45, type: 'spring', stiffness: 220, damping: 18 }}
            className="flex flex-col items-center overflow-hidden w-full px-1"
          >
            <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400 mb-1 animate-bounce" />
            <span className="font-pixel text-[10px] sm:text-sm text-yellow-400 font-bold mb-1 text-glow truncate w-full block" title={top3[0]?.nickname}>
              {top3[0]?.nickname || 'CHAMPION'}
            </span>
            <div className="font-pixel text-[11px] sm:text-sm text-terminal-green mb-2 text-glow">
              {top3[0]?.score || 1840} PTS
            </div>
            <div className="w-full h-32 sm:h-44 bg-terminal-green/10 border-t-2 border-l-2 border-r-2 border-terminal-green flex flex-col justify-between p-2 shadow-terminal-glow">
              <span className="font-pixel text-lg sm:text-xl text-yellow-400 font-bold">#1</span>
              <span className="text-[9px] sm:text-[10px] text-terminal-green font-pixel font-bold">CHAMPION</span>
            </div>
          </motion.div>

          {/* 3rd Place */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
            className="flex flex-col items-center overflow-hidden w-full px-1"
          >
            <span className="font-pixel text-[9px] sm:text-xs text-amber-600 mb-1 truncate w-full block" title={top3[2]?.nickname}>
              {top3[2]?.nickname || 'THIRD'}
            </span>
            <div className="font-pixel text-[10px] sm:text-xs text-terminal-green mb-2">
              {top3[2]?.score || 1580} PTS
            </div>
            <div className="w-full h-16 sm:h-24 bg-blackout-surface border-t-2 border-l-2 border-r-2 border-amber-700 flex flex-col justify-between p-2">
              <span className="font-pixel text-xs sm:text-sm text-amber-600">#3</span>
              <span className="text-[9px] sm:text-[10px] text-amber-700 font-pixel">BRONZE</span>
            </div>
          </motion.div>
        </div>
      </TerminalBox>

      {/* User Performance Breakdown */}
      <TerminalBox title="YOUR COMBAT METRICS" badge="SCORECARD">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3 bg-blackout-surface border border-blackout-border">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">TOTAL SCORE</div>
            <div className="font-pixel text-base sm:text-lg text-terminal-green text-glow">
              {userScore}
            </div>
            <div className="text-[9px] text-zinc-500 font-mono">/ 2250 MAX</div>
          </div>

          <div className="p-3 bg-blackout-surface border border-blackout-border">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">QUESTIONS</div>
            <div className="font-pixel text-base sm:text-lg text-terminal-green">
              15 / 15
            </div>
            <div className="text-[9px] text-zinc-500 font-mono">COMPLETED</div>
          </div>

          <div className="p-3 bg-blackout-surface border border-blackout-border">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">ACCURACY</div>
            <div className="font-pixel text-base sm:text-lg text-terminal-green">
              {accuracy}%
            </div>
            <div className="text-[9px] text-zinc-500 font-mono">HIT RATE</div>
          </div>

          <div className="p-3 bg-blackout-surface border border-blackout-border">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">SECURITY STATUS</div>
            <div className="font-pixel text-base sm:text-lg text-terminal-green">
              CLEAN
            </div>
            <div className="text-[9px] text-zinc-500 font-mono">ZERO STRIKES</div>
          </div>
        </div>
      </TerminalBox>

      {/* View Full Leaderboard & Play Again */}
      <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {onViewLeaderboard && (
          <button
            onClick={() => {
              soundEngine.playBlip();
              onViewLeaderboard();
            }}
            className="w-full py-4 border-2 border-terminal-green text-terminal-green hover:bg-terminal-green/10 font-pixel text-xs sm:text-sm font-bold tracking-wider transition-all flex items-center justify-center gap-2"
          >
            <Trophy className="w-4 h-4" />
            <span>VIEW LIVE LEADERBOARD</span>
          </button>
        )}
        <button
          onClick={() => {
            soundEngine.playBlip();
            onPlayAgain();
          }}
          className="w-full py-4 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-xs sm:text-sm font-bold tracking-wider transition-all flex items-center justify-center gap-2 shadow-terminal-glow"
        >
          <RotateCcw className="w-4 h-4" />
          <span>RETURN TO LOBBY</span>
        </button>
      </div>
    </div>
  );
}
