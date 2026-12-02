import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, AlertOctagon, Terminal, RefreshCw } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function DisqualifiedScreen({ 
  user, 
  onReset 
}) {
  useEffect(() => {
    soundEngine.playStrikeAlarm();
  }, []);

  return (
    <div className="min-h-screen bg-blackout-bg flex items-center justify-center p-4 emergency-mode">
      <div className="max-w-xl w-full">
        <TerminalBox 
          title="SECURITY VIOLATION // TERMINAL TERMINATED" 
          badge="STRIKE 3/3 - DISQUALIFIED"
          isEmergency={true}
          className="shadow-red-alert text-center"
        >
          {/* Skull / Warning Icon */}
          <div className="my-6">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="w-24 h-24 mx-auto rounded-full bg-terminal-red/15 border-4 border-terminal-red flex items-center justify-center shadow-red-alert mb-4"
            >
              <AlertOctagon className="w-14 h-14 text-terminal-red text-glow-red" />
            </motion.div>

            <h1 className="font-pixel text-xl sm:text-2xl text-terminal-red text-glow-red tracking-wider mb-2">
              DISQUALIFICATION NOTICE
            </h1>
            <p className="text-sm font-mono text-zinc-300">
              USER: <span className="text-terminal-red font-bold">@{user?.nickname || 'STUDENT'}</span>
            </p>
          </div>

          {/* Audit Log Box */}
          <div className="text-left bg-blackout-surface border border-terminal-red/40 p-4 mb-6 font-mono text-xs space-y-2">
            <div className="text-[10px] text-terminal-red uppercase font-bold border-b border-terminal-red/30 pb-1">
              ANTI-CHEAT AUDIT RECORD (ZERO-TOLERANCE ENFORCEMENT)
            </div>
            <div className="space-y-1 text-zinc-300">
              <div className="flex justify-between">
                <span>STRIKE 1: TAB_VISIBILITY_HIDDEN</span>
                <span className="text-terminal-red">RECORDED</span>
              </div>
              <div className="flex justify-between">
                <span>STRIKE 2: WINDOW_BLUR_LOST_FOCUS</span>
                <span className="text-terminal-red">RECORDED</span>
              </div>
              <div className="flex justify-between">
                <span>STRIKE 3: TAB_VISIBILITY_HIDDEN</span>
                <span className="text-terminal-red font-bold">DISQUALIFIED</span>
              </div>
            </div>
            <div className="pt-2 border-t border-terminal-red/20 text-[11px] text-zinc-400">
              All question rights have been permanently voided. Incident logged in CARE Admin Security Ledger.
            </div>
          </div>

          {/* Reset / Return for Testing */}
          <div className="pt-2">
            <button
              onClick={() => {
                soundEngine.playBlip();
                onReset();
              }}
              className="w-full py-3 border border-terminal-red hover:bg-terminal-red/10 text-terminal-red font-pixel text-xs tracking-wider transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>CLEAR INCIDENTS & RESTART ARENA SESSION</span>
            </button>
          </div>
        </TerminalBox>
      </div>
    </div>
  );
}
