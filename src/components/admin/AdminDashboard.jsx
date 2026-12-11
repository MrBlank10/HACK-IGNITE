import React, { useState } from 'react';
import { Play, Pause, Square, Monitor, Users, HelpCircle, ShieldAlert, Trophy, LogOut, BarChart3, RotateCcw } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import LiveLeaderboardView from '../common/LiveLeaderboardView';
import ParticipantsView from './ParticipantsView';
import QuestionControlView from './QuestionControlView';
import AntiCheatView from './AntiCheatView';
import { soundEngine } from '../../utils/soundEngine';

export default function AdminDashboard({
  competitionStatus = 'RUNNING',
  onUpdateStatus,
  participants = [],
  incidents = [],
  onDisqualifyUser,
  onResetStrikes,
  onSimulateIncident,
  onSimulateScorePulse,
  onClearHistory,
  onOpenProjector,
  onLogout
}) {
  const [activeTab, setActiveTab] = useState('OVERVIEW'); // 'OVERVIEW' | 'PARTICIPANTS' | 'QUESTIONS' | 'LEADERBOARD' | 'ANTI_CHEAT'

  const totalParticipants = participants.length;
  const activeCount = participants.filter(p => p.status === 'ANSWERING').length;
  const dqCount = participants.filter(p => p.strikes >= 3 || p.status === 'DISQUALIFIED').length;
  const avgScore = totalParticipants > 0 ? Math.round(participants.reduce((acc, p) => acc + p.score, 0) / totalParticipants) : 0;

  return (
    <div className="w-full max-w-7xl mx-auto p-3 sm:p-6 space-y-5 overflow-x-hidden pixel-transition">
      {/* Top Command Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-blackout-card border border-blackout-border p-3 sm:p-4 shadow-terminal-glow">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 border border-terminal-green bg-blackout-surface flex items-center justify-center flex-shrink-0">
            <ShieldAlert className="w-5 h-5 text-terminal-green animate-pulse" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-pixel text-xs sm:text-sm text-terminal-green text-glow">
                ADMIN COMMAND CENTER
              </span>
              <span className={`px-2 py-0.5 text-[9px] font-pixel flex-shrink-0 ${
                competitionStatus === 'RUNNING' ? 'bg-terminal-green text-blackout-bg font-bold animate-pulse' :
                competitionStatus === 'PAUSED' ? 'bg-yellow-400 text-blackout-bg font-bold' :
                'bg-zinc-700 text-zinc-300'
              }`}>
                {competitionStatus}
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-zinc-400 font-mono truncate">
              REAL-TIME ORCHESTRATION & ANTI-CHEAT ENFORCEMENT
            </div>
          </div>
        </div>

        {/* Global Controls & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {competitionStatus !== 'RUNNING' ? (
            <button
              onClick={() => {
                soundEngine.playSuccess();
                onUpdateStatus('RUNNING');
              }}
              className="px-2.5 sm:px-3 py-2 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-[10px] sm:text-xs font-bold flex items-center gap-1.5 shadow-terminal-glow"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>START ARENA</span>
            </button>
          ) : (
            <button
              onClick={() => {
                soundEngine.playBlip();
                onUpdateStatus('PAUSED');
              }}
              className="px-2.5 sm:px-3 py-2 bg-yellow-500 hover:bg-yellow-400 text-blackout-bg font-pixel text-[10px] sm:text-xs font-bold flex items-center gap-1.5"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              <span>PAUSE ARENA</span>
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playStrikeAlarm();
              onUpdateStatus('ENDED');
            }}
            className="px-2.5 sm:px-3 py-2 border border-terminal-red hover:bg-terminal-red/10 text-terminal-red font-pixel text-[10px] sm:text-xs flex items-center gap-1.5"
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            <span>END ARENA</span>
          </button>

          <button
            onClick={() => {
              soundEngine.playBlip();
              onOpenProjector();
            }}
            className="px-2.5 sm:px-3 py-2 border border-terminal-green hover:bg-terminal-green/10 text-terminal-green font-pixel text-[10px] sm:text-xs flex items-center gap-1.5"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>4K PROJECTOR</span>
          </button>

          {onClearHistory && (
            <button
              onClick={() => {
                if (window.confirm('Remove all previous players, scores, attempts, and anti-cheat incidents and reset arena to LOBBY?')) {
                  soundEngine.playStrikeAlarm();
                  onClearHistory();
                }
              }}
              className="px-2.5 sm:px-3 py-2 border border-terminal-red/70 hover:bg-terminal-red/10 text-terminal-red font-pixel text-[10px] sm:text-xs flex items-center gap-1.5"
              title="Clear all scores, attempts, and security incidents"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>CLEAR HISTORY</span>
            </button>
          )}

          <button
            onClick={() => {
              soundEngine.playBlip();
              onLogout();
            }}
            className="p-2 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-zinc-200"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-blackout-border gap-1.5 sm:gap-2 text-xs font-mono overflow-x-auto pb-1 max-w-full no-scrollbar">
        {[
          { id: 'OVERVIEW', label: 'OVERVIEW', icon: BarChart3 },
          { id: 'PARTICIPANTS', label: `PARTICIPANTS (${totalParticipants})`, icon: Users },
          { id: 'QUESTIONS', label: 'QUESTIONS (50)', icon: HelpCircle },
          { id: 'LEADERBOARD', label: 'LIVE LEADERBOARD', icon: Trophy },
          { id: 'ANTI_CHEAT', label: `ANTI-CHEAT (${incidents.length})`, icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                soundEngine.playBlip();
                setActiveTab(tab.id);
              }}
              className={`px-3 sm:px-4 py-2 sm:py-2.5 flex items-center gap-2 border-b-2 font-semibold transition-all whitespace-nowrap flex-shrink-0 ${
                isActive
                  ? 'border-terminal-green text-terminal-green bg-terminal-green/5'
                  : 'border-transparent text-zinc-400 hover:text-terminal-dimGreen'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-4 bg-blackout-card border border-blackout-border">
              <div className="text-[10px] text-zinc-500 font-mono mb-1">TOTAL CONNECTED</div>
              <div className="font-pixel text-xl sm:text-2xl text-terminal-green text-glow">
                {totalParticipants}
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-1">@care.ac.in verified</div>
            </div>

            <div className="p-4 bg-blackout-card border border-blackout-border">
              <div className="text-[10px] text-zinc-500 font-mono mb-1">CURRENTLY ANSWERING</div>
              <div className="font-pixel text-xl sm:text-2xl text-terminal-green">
                {activeCount}
              </div>
              <div className="text-[10px] text-terminal-dimGreen font-mono mt-1">Active Question Timers</div>
            </div>

            <div className="p-4 bg-blackout-card border border-terminal-red/40">
              <div className="text-[10px] text-zinc-500 font-mono mb-1">DISQUALIFIED</div>
              <div className="font-pixel text-xl sm:text-2xl text-terminal-red text-glow-red">
                {dqCount}
              </div>
              <div className="text-[10px] text-terminal-red font-mono mt-1">3 Strikes Enforced</div>
            </div>

            <div className="p-4 bg-blackout-card border border-blackout-border">
              <div className="text-[10px] text-zinc-500 font-mono mb-1">AVERAGE ARENA SCORE</div>
              <div className="font-pixel text-xl sm:text-2xl text-terminal-green">
                {avgScore}
              </div>
              <div className="text-[10px] text-zinc-500 font-mono mt-1">PTS / Combatant</div>
            </div>
          </div>

          {/* Quick Dual View: Top 5 & Recent Cheat Alerts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TerminalBox title="LIVE LEADERBOARD SNAPSHOT" badge="TOP 5">
              <div className="space-y-2">
                {participants.length === 0 ? (
                  <div className="p-4 text-center text-xs font-mono text-zinc-500 border border-blackout-border bg-blackout-surface">
                    NO PARTICIPANTS JOINED YET
                  </div>
                ) : (
                  participants.slice(0, 5).map((p, idx) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between p-2.5 bg-blackout-surface border border-blackout-border text-xs font-mono gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="font-pixel text-[10px] text-terminal-green w-5 flex-shrink-0">
                          #{idx + 1}
                        </span>
                        <span className="font-semibold text-zinc-200 truncate" title={p.nickname}>
                          {p.nickname}
                        </span>
                      </div>
                      <div className="font-pixel text-terminal-green text-glow flex-shrink-0 whitespace-nowrap">
                        {p.score} PTS
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TerminalBox>

            <TerminalBox title="SECURITY FEED (LAST ALERTS)" badge="WATCHDOG" isEmergency={incidents.length > 0}>
              <div className="space-y-2">
                {incidents.length === 0 ? (
                  <div className="p-4 text-center text-xs font-mono text-zinc-500 border border-blackout-border bg-blackout-surface">
                    NO SECURITY INCIDENTS RECORDED
                  </div>
                ) : (
                  incidents.slice(0, 3).map((inc) => (
                    <div
                      key={inc.id}
                      className="p-2.5 bg-blackout-surface border border-terminal-red/30 text-xs font-mono text-zinc-300"
                    >
                      <div className="flex flex-wrap justify-between items-center gap-1 mb-1">
                        <span className="text-terminal-red font-bold truncate">@{inc.nickname}</span>
                        <span className="text-[10px] text-zinc-500 flex-shrink-0">{inc.timestamp}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400 break-words">
                        {inc.violationType} — <span className="text-terminal-red font-semibold">{inc.actionTaken}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TerminalBox>
          </div>
        </div>
      )}

      {/* TAB CONTENT: PARTICIPANTS */}
      {activeTab === 'PARTICIPANTS' && (
        <ParticipantsView
          participants={participants}
          onDisqualifyUser={onDisqualifyUser}
          onResetStrikes={onResetStrikes}
        />
      )}

      {/* TAB CONTENT: QUESTIONS */}
      {activeTab === 'QUESTIONS' && (
        <QuestionControlView />
      )}

      {/* TAB CONTENT: LIVE LEADERBOARD */}
      {activeTab === 'LEADERBOARD' && (
        <LiveLeaderboardView
          participants={participants}
          isAdmin={true}
          onSimulatePulse={onSimulateScorePulse}
          onOpenProjector={onOpenProjector}
        />
      )}

      {/* TAB CONTENT: ANTI-CHEAT */}
      {activeTab === 'ANTI_CHEAT' && (
        <AntiCheatView
          incidents={incidents}
          onSimulateNewIncident={onSimulateIncident}
        />
      )}
    </div>
  );
}
