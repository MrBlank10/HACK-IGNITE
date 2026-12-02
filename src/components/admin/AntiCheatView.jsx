import React from 'react';
import { ShieldAlert, AlertTriangle, Eye, ShieldCheck, UserX, Clock } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function AntiCheatView({ 
  incidents = [], 
  onSimulateNewIncident 
}) {
  return (
    <div className="space-y-4">
      {/* Anti-cheat summary banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3 bg-blackout-card border border-terminal-red/50">
          <div className="text-[10px] text-zinc-500 font-mono mb-1">TOTAL INCIDENTS LOGGED</div>
          <div className="font-pixel text-lg text-terminal-red text-glow-red">
            {incidents.length}
          </div>
        </div>

        <div className="p-3 bg-blackout-card border border-terminal-red">
          <div className="text-[10px] text-zinc-500 font-mono mb-1">DISQUALIFIED COMBATANTS</div>
          <div className="font-pixel text-lg text-terminal-red text-glow-red">
            {incidents.filter(i => i.strikeNumber >= 3).length}
          </div>
        </div>

        <div className="p-3 bg-blackout-card border border-terminal-green/40 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] text-zinc-500 font-mono mb-1">WATCHDOG ENGINE</div>
            <div className="font-pixel text-[10px] sm:text-xs text-terminal-green">PAGE VISIBILITY API: ACTIVE</div>
          </div>
          <button
            onClick={() => {
              soundEngine.playStrikeAlarm();
              onSimulateNewIncident();
            }}
            className="px-2 py-1.5 bg-terminal-red/20 border border-terminal-red text-terminal-red hover:bg-terminal-red hover:text-blackout-bg font-mono text-xs transition-colors flex-shrink-0"
          >
            + Test Incident
          </button>
        </div>
      </div>

      {/* Incident Stream Table */}
      <TerminalBox 
        title="LIVE ANTI-CHEAT SECURITY TELEMETRY" 
        badge="REAL-TIME MONITOR"
        isEmergency={incidents.length > 0}
      >
        <div className="space-y-2">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="p-3 bg-blackout-surface border border-terminal-red/30 hover:border-terminal-red transition-colors text-xs font-mono rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2"
            >
              <div className="space-y-1 min-w-0 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-terminal-red animate-pulse flex-shrink-0" />
                  <span className="font-bold text-terminal-red">
                    {inc.id}
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="font-semibold text-zinc-200 truncate">
                    @{inc.nickname}
                  </span>
                  <span className="px-1.5 py-0.5 bg-terminal-red/20 text-terminal-red border border-terminal-red/40 font-pixel text-[9px] flex-shrink-0">
                    STRIKE {inc.strikeNumber}/3
                  </span>
                </div>

                <div className="text-zinc-400 text-[11px] flex flex-wrap gap-2">
                  <span>VIOLATION: <b className="text-terminal-red">{inc.violationType}</b></span>
                  <span>•</span>
                  <span>QUESTION: Q{inc.questionSeq}/15</span>
                  <span>•</span>
                  <span>TIME: {inc.timestamp}</span>
                </div>

                <div className="text-[10px] text-zinc-500 font-mono">
                  {inc.clientMetadata}
                </div>
              </div>

              <div className="sm:text-right">
                <div className="font-pixel text-[10px] text-terminal-red">
                  {inc.actionTaken}
                </div>
              </div>
            </div>
          ))}
        </div>
      </TerminalBox>
    </div>
  );
}
