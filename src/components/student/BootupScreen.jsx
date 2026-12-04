import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Terminal, Shield, Cpu, Activity, FastForward } from 'lucide-react';
import { soundEngine } from '../../utils/soundEngine';

export default function BootupScreen({ onComplete }) {
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);

  const BOOT_SEQUENCE = [
    { text: "SYSTEM BIOS v4.02 - BLACKOUT KERNEL LOADED", delay: 200 },
    { text: "CPU: QUANTUM CORE x64 @ 4.20 GHz ................. [ OK ]", delay: 450 },
    { text: "CHECKING MEMORY INTEGRITY: 16384 MB ALLOCATED ..... [ OK ]", delay: 800 },
    { text: "INITIALIZING CARE.AC.IN AUTH SUBSYSTEM ........... [ OK ]", delay: 1100 },
    { text: "STARTING ANTI-CHEAT MONITOR & TAB-SWITCH WATCHDOG . [ OK ]", delay: 1400 },
    { text: "CONNECTING WEBSOCKET PROTOCOL TO /arena .......... [ OK ]", delay: 1700 },
    { text: "LOADING KOLLYWOOD & CRICKET QUESTION PACKS ....... [ OK ]", delay: 2000 },
    { text: "CALIBRATING 10s SERVER-AUTHORITATIVE CHRONOMETER .. [ OK ]", delay: 2300 },
    { text: "SYSTEM READY. LAUNCHING HACK-IGNITE CLIENT ........ [ READY ]", delay: 2600 }
  ];

  useEffect(() => {
    const timers = BOOT_SEQUENCE.map((item, index) =>
      setTimeout(() => {
        setLogs(prev => [...prev, item.text]);
        setProgress(Math.round(((index + 1) / BOOT_SEQUENCE.length) * 100));
        soundEngine.playBlip();
      }, item.delay)
    );

    const completionTimer = setTimeout(() => {
      onComplete();
    }, 3100);

    return () => {
      timers.forEach(clearTimeout);
      clearTimeout(completionTimer);
    };
  }, [onComplete]);

  return (
    <div className="min-h-screen bg-blackout-bg flex flex-col justify-between p-4 sm:p-8 font-mono select-none pixel-transition">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-terminal-green/30 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-5 h-5 text-terminal-green animate-pulse flex-shrink-0" />
          <span className="font-pixel text-[11px] sm:text-sm text-terminal-green text-glow truncate">
            HACK-IGNITE // BOOT SEQUENCE
          </span>
        </div>
        <button
          onClick={() => {
            soundEngine.playBlip();
            onComplete();
          }}
          className="flex items-center gap-1 text-xs text-terminal-dimGreen hover:text-terminal-green hover:underline border border-terminal-dimGreen/40 px-2 py-1 bg-blackout-card flex-shrink-0"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>SKIP BOOT</span>
        </button>
      </div>

      {/* Terminal Log Console */}
      <div className="my-auto max-w-2xl mx-auto w-full bg-blackout-card border border-blackout-border p-4 sm:p-6 shadow-terminal-glow">
        <div className="flex items-center gap-2 mb-4 text-xs text-terminal-dimGreen pb-2 border-b border-blackout-border overflow-hidden">
          <Cpu className="w-4 h-4 text-terminal-green flex-shrink-0" />
          <span className="typewriter-effect">DIAGNOSTIC TELEMETRY RUNTIME</span>
        </div>

        <div className="space-y-2 text-xs sm:text-sm min-h-[220px]">
          {logs.map((log, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-start gap-2 text-terminal-green"
            >
              <span className="text-terminal-dimGreen select-none">&gt;&gt;</span>
              <span className={log.includes('[ READY ]') ? 'text-glow font-bold text-terminal-green' : ''}>
                {log}
              </span>
            </motion.div>
          ))}
          {logs.length < BOOT_SEQUENCE.length && (
            <div className="inline-block w-2.5 h-4 bg-terminal-green animate-pulse ml-4 align-middle" />
          )}
        </div>

        {/* HACK-IGNITE Logo Reveal */}
        {progress >= 90 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className="mt-4 py-3 border border-terminal-green/60 bg-terminal-green/10 text-center shadow-terminal-glow"
          >
            <div className="font-pixel text-base sm:text-xl text-terminal-green text-glow tracking-widest glitch-active" data-text="HACK-IGNITE">
              HACK-IGNITE
            </div>
            <div className="text-[10px] font-mono text-terminal-dimGreen mt-1">
              BLACKOUT TERMINAL // INITIALIZED
            </div>
          </motion.div>
        )}

        {/* Progress Bar */}
        <div className="mt-6 pt-4 border-t border-blackout-border">
          <div className="flex justify-between text-xs font-mono mb-1 text-terminal-dimGreen">
            <span>KERNEL INITIALIZATION</span>
            <span className="font-pixel text-[10px] text-terminal-green">{progress}%</span>
          </div>
          <div className="w-full h-2.5 bg-blackout-surface border border-terminal-green/30 p-0.5">
            <motion.div
              className="h-full bg-terminal-green shadow-terminal-glow"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "easeInOut" }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Footer Details */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-terminal-dimGreen/70 border-t border-terminal-green/20 pt-3 gap-2">
        <div className="flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-terminal-green" />
          <span>CARE COLLEGE OF ENGINEERING // AUTONOMOUS SYSTEM</span>
        </div>
        <div className="font-pixel text-[9px]">
          MEM: 16GB // PORT: 5000 // PROTOCOL: WSS
        </div>
      </div>
    </div>
  );
}
