import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Skull, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export default function FinalBossCinematic({ onBossReady }) {
  const [count, setCount] = useState(3);
  const onReadyRef = useRef(onBossReady);
  onReadyRef.current = onBossReady;

  useEffect(() => {
    soundEngine.playStrikeAlarm();

    const interval = setInterval(() => {
      setCount((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (count === 0) {
      const t = setTimeout(() => onReadyRef.current(), 80);
      return () => clearTimeout(t);
    } else if (count < 3) {
      soundEngine.playTick(true);
    }
  }, [count]);

  return (
    <div className="fixed inset-0 z-50 bg-blackout-bg flex flex-col items-center justify-center p-4 select-none emergency-mode border-4 border-terminal-red">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-xl w-full text-center space-y-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-terminal-red text-blackout-bg font-pixel text-xs font-bold tracking-widest shadow-red-alert">
          <AlertTriangle className="w-4 h-4 fill-current animate-bounce" />
          <span>CRITICAL ENCOUNTER DETECTED</span>
          <AlertTriangle className="w-4 h-4 fill-current animate-bounce" />
        </div>

        {/* Animated Boss Emblem */}
        <motion.div
          animate={{ rotate: [0, -3, 3, 0], scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-28 h-28 mx-auto rounded-full bg-terminal-red/10 border-4 border-terminal-red flex items-center justify-center shadow-red-alert"
        >
          <Skull className="w-16 h-16 text-terminal-red text-glow-red" />
        </motion.div>

        <div className="space-y-2">
          <h1 className="font-pixel text-2xl sm:text-3xl text-terminal-red text-glow-red tracking-wider">
            FINAL BOSS ROUND
          </h1>
          <p className="text-sm sm:text-base font-mono text-zinc-300">
            CHITTI 2.0 PROTOCOL // MAXIMUM OVERDRIVE ENGAGED
          </p>
          <p className="text-xs font-mono text-terminal-dimGreen">
            QUESTION 15 OF 15 — SPEED AND ACCURACY CRITICAL
          </p>
        </div>

        {/* 3-Second Count */}
        <div className="pt-4">
          <div className="font-pixel text-5xl sm:text-6xl text-terminal-red text-glow-red animate-pulse">
            {count}
          </div>
          <div className="text-xs font-mono text-zinc-500 mt-2">
            INITIALIZING BOSS MCQ INTERFACE...
          </div>
        </div>
      </motion.div>
    </div>
  );
}
