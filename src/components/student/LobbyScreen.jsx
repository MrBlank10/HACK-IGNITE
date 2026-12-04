import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Radio, Users, Clock, Zap, ShieldAlert, Play, Volume2, CheckCircle2 } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function LobbyScreen({
  user,
  onEnterArena,
  liveParticipantsCount = 1,
  competitionStatus = 'LOBBY'
}) {
  const isArenaOpen = competitionStatus === 'RUNNING';
  const [testedAudio, setTestedAudio] = useState(false);

  const testAudioEffect = (type) => {
    setTestedAudio(true);
    if (type === 'blip') soundEngine.playBlip();
    if (type === 'tick') soundEngine.playTick(true);
    if (type === 'siren') {
      soundEngine.startSiren();
      setTimeout(() => soundEngine.stopSiren(), 1200);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Lobby Hero Status */}
      <TerminalBox title="MATCH LOBBY // GATEWAY ENGAGED" badge="STATUS: STANDBY" className="text-center py-6 sm:py-8">
        <div className="max-w-xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-terminal-green/10 border border-terminal-green text-terminal-green text-xs font-mono shadow-terminal-glow">
            <Radio className="w-4 h-4 text-terminal-green animate-pulse" />
            <span className="font-pixel text-[10px]">TRANSMISSION CHANNEL: OPEN</span>
          </div>

          <h2 className="font-pixel text-base sm:text-xl text-terminal-green text-glow">
            WELCOME, @{user?.nickname || 'PARTICIPANT'}
          </h2>
          <p className="text-xs sm:text-sm text-terminal-dimGreen font-mono">
            CONNECTED TO THE HACK-IGNITE ENGINE. COMPETITION ORCHESTRATION IS PRIMED.
          </p>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4">
            <div className="p-3 bg-blackout-surface border border-blackout-border">
              <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs font-mono mb-1">
                <Users className="w-3.5 h-3.5 text-terminal-green" />
                <span>ONLINE HACKERS</span>
              </div>
              <div className="font-pixel text-base text-terminal-green text-glow">
                {liveParticipantsCount}
              </div>
            </div>

            <div className="p-3 bg-blackout-surface border border-blackout-border">
              <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs font-mono mb-1">
                <Clock className="w-3.5 h-3.5 text-terminal-green" />
                <span>TIMER / QUESTION</span>
              </div>
              <div className="font-pixel text-base text-terminal-green text-glow">
                15 SEC
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 p-3 bg-blackout-surface border border-blackout-border">
              <div className="flex items-center justify-center gap-1.5 text-zinc-400 text-xs font-mono mb-1">
                <Zap className="w-3.5 h-3.5 text-terminal-green" />
                <span>MAX BONUS</span>
              </div>
              <div className="font-pixel text-base text-terminal-green text-glow">
                +50 PTS
              </div>
            </div>
          </div>
        </div>
      </TerminalBox>

      {/* Arena Rules & Competition Protocol */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TerminalBox title="COMPETITION PROTOCOL" badge="RULES">
          <ul className="space-y-3 text-xs font-mono text-zinc-300">
            <li className="flex items-start gap-2">
              <span className="text-terminal-green font-bold">&gt;&gt;</span>
              <span>
                <strong className="text-terminal-green">15 Randomized Questions:</strong> Kollywood satire & Cricket themed beginner Python questions.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-terminal-green font-bold">&gt;&gt;</span>
              <span>
                <strong className="text-terminal-green">100 Base Points:</strong> Awarded for every correct answer submitted before the 15s deadline (20s for Final Boss).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-terminal-green font-bold">&gt;&gt;</span>
              <span>
                <strong className="text-terminal-green">Up to 50 Speed Bonus:</strong> The faster you click, the higher your speed score.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-terminal-green font-bold">&gt;&gt;</span>
              <span>
                <strong className="text-terminal-green">Final Boss (Q15):</strong> High-stakes cinematic final round before podium coronation!
              </span>
            </li>
          </ul>
        </TerminalBox>

        <TerminalBox title="ANTI-CHEAT WATCHDOG" badge="WARNING" isEmergency={false}>
          <div className="space-y-3 text-xs font-mono text-zinc-300">
            <div className="p-2.5 bg-terminal-red/10 border border-terminal-red/40 text-terminal-red">
              <div className="flex items-center gap-1.5 font-bold mb-1">
                <ShieldAlert className="w-4 h-4" />
                <span>TAB-SWITCHING WILL BE PUNISHED</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Minimizing the window, opening a secondary browser tab, or app switching triggers a strike.
              </p>
            </div>
            <ul className="space-y-1.5 text-[11px] text-zinc-400">
              <li>• <span className="text-terminal-red">Strike 1:</span> Active question invalidated (0 pts).</li>
              <li>• <span className="text-terminal-red">Strike 2:</span> Second warning & voided question.</li>
              <li>• <span className="text-terminal-red">Strike 3:</span> <strong className="text-terminal-red">IMMEDIATE DISQUALIFICATION.</strong></li>
            </ul>
          </div>
        </TerminalBox>
      </div>

      {/* Sound Check & Launch */}
      <TerminalBox title="AUDIO & DEVICE READINESS" badge="SYSTEM CHECK">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-xs font-mono text-terminal-green">
              <Volume2 className="w-4 h-4" />
              <span>TEST RETRO SOUND SYNTHESIZER:</span>
            </div>
            <p className="text-[11px] text-zinc-400 font-mono">
              Emergency siren and ticks play during the last 3 seconds of every question.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => testAudioEffect('blip')}
              className="px-2.5 py-1.5 border border-terminal-dimGreen hover:border-terminal-green bg-blackout-surface text-terminal-green text-xs font-mono"
            >
              Test Blip
            </button>
            <button
              onClick={() => testAudioEffect('tick')}
              className="px-2.5 py-1.5 border border-terminal-dimGreen hover:border-terminal-green bg-blackout-surface text-terminal-green text-xs font-mono"
            >
              Test Tick
            </button>
            <button
              onClick={() => testAudioEffect('siren')}
              className="px-2.5 py-1.5 border border-terminal-red hover:border-terminal-red/80 bg-terminal-red/10 text-terminal-red text-xs font-mono"
            >
              Test Siren
            </button>
          </div>
        </div>
      </TerminalBox>

      {/* Launch Arena Button (Gated by Admin) */}
      <div className="pt-2">
        <motion.button
          whileHover={isArenaOpen ? { scale: 1.01 } : {}}
          whileTap={isArenaOpen ? { scale: 0.99 } : {}}
          disabled={!isArenaOpen}
          onClick={() => {
            if (!isArenaOpen) return;
            soundEngine.playSuccess();
            onEnterArena();
          }}
          className={`w-full py-4 font-pixel text-xs sm:text-base font-bold tracking-wider transition-all flex items-center justify-center gap-3 border-2 ${
            isArenaOpen
              ? 'bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg shadow-terminal-glow-lg border-terminal-green cursor-pointer'
              : 'bg-blackout-card text-zinc-400 border-blackout-border cursor-not-allowed opacity-80'
          }`}
        >
          <Play className="w-5 h-5 fill-current" />
          <span>
            {isArenaOpen
              ? 'ENTER ARENA // START COMPETITION'
              : `ARENA ${competitionStatus} // AWAITING ADMIN TO START`}
          </span>
        </motion.button>
      </div>
    </div>
  );
}
