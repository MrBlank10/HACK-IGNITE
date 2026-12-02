import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, Zap, ArrowRight } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import RollingNumber from '../common/RollingNumber';
import { soundEngine } from '../../utils/soundEngine';

export default function ResultTransition({ 
  result, 
  onNextQuestion 
}) {
  const [progress, setProgress] = useState(100);
  const onNextRef = useRef(onNextQuestion);
  onNextRef.current = onNextQuestion;
  const triggeredRef = useRef(false);

  const isCorrect = result.isCorrect;
  const isTimeout = result.isTimeout;
  const isInvalidated = result.isInvalidated;

  useEffect(() => {
    triggeredRef.current = false;
    setProgress(100);
    // 2-second countdown
    const duration = 2000;
    const intervalTime = 50;
    const step = 100 / (duration / intervalTime);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev - step <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - step;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  // Trigger next question outside state updater once progress reaches 0
  useEffect(() => {
    if (progress === 0 && !triggeredRef.current) {
      triggeredRef.current = true;
      const timeout = setTimeout(() => {
        onNextRef.current();
      }, 40);
      return () => clearTimeout(timeout);
    }
  }, [progress]);

  return (
    <div className="fixed inset-0 z-50 bg-blackout-bg/90 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="max-w-lg w-full"
      >
        <TerminalBox 
          title="QUESTION RESULT // TELEMETRY" 
          badge={isCorrect ? 'ACCEPTED' : isTimeout ? 'TIMEOUT' : isInvalidated ? 'VOIDED' : 'REJECTED'}
          isEmergency={!isCorrect}
          className="shadow-terminal-glow-lg text-center"
        >
          {/* Main Visual Icon */}
          <div className="my-4 flex flex-col items-center justify-center">
            {isCorrect ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="w-20 h-20 rounded-full bg-terminal-green/20 border-2 border-terminal-green flex items-center justify-center shadow-terminal-glow-lg mb-2"
              >
                <CheckCircle2 className="w-12 h-12 text-terminal-green text-glow" />
              </motion.div>
            ) : isTimeout ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-20 h-20 rounded-full bg-terminal-amber/20 border-2 border-terminal-amber flex items-center justify-center mb-2"
              >
                <Clock className="w-12 h-12 text-terminal-amber" />
              </motion.div>
            ) : (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-20 h-20 rounded-full bg-terminal-red/20 border-2 border-terminal-red flex items-center justify-center shadow-red-alert mb-2"
              >
                {/* Rejection Cross */}
                <XCircle className="w-12 h-12 text-terminal-red text-glow-red" />
              </motion.div>
            )}

            <div className={`font-pixel text-lg sm:text-xl tracking-wider ${
              isCorrect ? 'text-terminal-green text-glow' : 'text-terminal-red text-glow-red'
            }`}>
              {isCorrect ? 'CORRECT ANSWER!' : isTimeout ? 'TIME EXPIRED!' : isInvalidated ? 'QUESTION VOIDED!' : 'INCORRECT ANSWER!'}
            </div>
            <div className="text-xs text-zinc-400 font-mono mt-1">
              {isCorrect ? 'VALIDATED AGAINST SERVER HASH' : isTimeout ? 'ZERO POINTS ALLOCATED' : isInvalidated ? 'TAB SWITCH PENALTY APPLIED' : 'SYNTAX OR LOGIC FAILURE'}
            </div>
          </div>

          {/* Points Breakdown */}
          <div className="grid grid-cols-3 gap-2 my-4 p-3 bg-blackout-surface border border-blackout-border">
            <div>
              <div className="text-[10px] text-zinc-500 font-mono">BASE POINTS</div>
              <div className="font-pixel text-sm text-terminal-green">
                +{result.basePoints || 0}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-zinc-500 font-mono">SPEED BONUS</div>
              <div className="font-pixel text-sm text-terminal-green">
                +{result.speedBonus || 0}
              </div>
            </div>
            <div className="border-l border-blackout-border pl-2">
              <div className="text-[10px] text-zinc-400 font-mono">XP GAINED</div>
              <div className={`font-pixel text-sm ${isCorrect ? 'text-terminal-green text-glow' : 'text-zinc-500'}`}>
                +<RollingNumber value={result.totalPoints || 0} duration={550} />
              </div>
            </div>
          </div>

          {/* Explanation Box */}
          <div className="text-left p-3 bg-blackout-surface border border-blackout-border text-xs font-mono text-zinc-300 mb-4">
            <div className="text-[10px] text-terminal-dimGreen uppercase mb-1 font-semibold">
              EXPLANATION & PUNCHLINE:
            </div>
            <p className="leading-relaxed">
              {result.explanation}
            </p>
          </div>

          {/* 2-Second Progress Countdown */}
          <div>
            <div className="flex justify-between items-center text-[10px] font-mono text-terminal-dimGreen mb-1">
              <span>LOADING NEXT QUESTION IN 2s...</span>
              <button 
                onClick={onNextQuestion}
                className="hover:text-terminal-green underline flex items-center gap-1"
              >
                <span>SKIP</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            <div className="w-full h-1.5 bg-blackout-surface border border-terminal-green/30">
              <motion.div
                className={`h-full ${isCorrect ? 'bg-terminal-green shadow-terminal-glow' : 'bg-terminal-red shadow-red-alert'}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </TerminalBox>
      </motion.div>
    </div>
  );
}
