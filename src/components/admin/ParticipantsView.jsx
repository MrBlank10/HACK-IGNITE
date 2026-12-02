import React, { useState } from 'react';
import { Search, UserX, ShieldAlert, CheckCircle, RefreshCw, Filter } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function ParticipantsView({ 
  participants = [], 
  onDisqualifyUser, 
  onResetStrikes 
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const filtered = participants.filter((p) => {
    const matchesSearch = 
      p.nickname.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterStatus === 'ALL') return matchesSearch;
    if (filterStatus === 'DISQUALIFIED') return matchesSearch && (p.strikes >= 3 || p.status === 'DISQUALIFIED');
    if (filterStatus === 'STRIKES') return matchesSearch && p.strikes > 0 && p.strikes < 3;
    return matchesSearch;
  });

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-blackout-card border border-blackout-border p-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by nickname or @care.ac.in email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-blackout-surface border border-blackout-border focus:border-terminal-green text-xs font-mono pl-9 pr-3 py-2 text-terminal-green outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Filter:
          </span>
          {['ALL', 'STRIKES', 'DISQUALIFIED'].map((status) => (
            <button
              key={status}
              onClick={() => {
                soundEngine.playBlip();
                setFilterStatus(status);
              }}
              className={`px-2.5 py-1 text-xs font-mono border transition-colors ${
                filterStatus === status
                  ? 'bg-terminal-green text-blackout-bg border-terminal-green font-bold'
                  : 'bg-blackout-surface text-zinc-400 border-blackout-border hover:text-terminal-green'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Participants Table */}
      <TerminalBox title="PARTICIPANT ROSTER" badge={`${filtered.length} HACKERS`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-blackout-border text-terminal-dimGreen select-none">
                <th className="py-2.5 px-3">RANK</th>
                <th className="py-2.5 px-3">COMBATANT</th>
                <th className="py-2.5 px-3">EMAIL</th>
                <th className="py-2.5 px-3">PROGRESS</th>
                <th className="py-2.5 px-3 text-right">SCORE</th>
                <th className="py-2.5 px-3 text-center">STRIKES</th>
                <th className="py-2.5 px-3 text-center">STATUS</th>
                <th className="py-2.5 px-3 text-right">CONTROLS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blackout-border">
              {filtered.map((item, index) => {
                const isDq = item.strikes >= 3 || item.status === 'DISQUALIFIED';
                return (
                  <tr 
                    key={item.id || item.nickname}
                    className={`hover:bg-terminal-green/5 transition-colors ${
                      isDq ? 'bg-terminal-red/5' : ''
                    }`}
                  >
                    <td className="py-2.5 px-3 font-pixel text-[10px] text-zinc-400">
                      #{index + 1}
                    </td>

                    <td className="py-2.5 px-3">
                      <span className="font-semibold text-terminal-green tracking-wider">
                        {item.nickname}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-zinc-400">
                      {item.email}
                    </td>

                    <td className="py-2.5 px-3 text-zinc-300">
                      Q{item.currentQuestion}/15
                    </td>

                    <td className="py-2.5 px-3 text-right font-pixel text-[11px] text-terminal-green text-glow">
                      {item.score}
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        {[1, 2, 3].map((dot) => (
                          <span
                            key={dot}
                            className={`w-2 h-2 rounded-full border ${
                              dot <= item.strikes
                                ? 'bg-terminal-red border-terminal-red shadow-red-alert'
                                : 'bg-blackout-border border-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-1.5 py-0.5 text-[9px] font-pixel ${
                        isDq 
                          ? 'bg-terminal-red text-blackout-bg font-bold' 
                          : item.status === 'ANSWERING'
                            ? 'bg-terminal-green/20 text-terminal-green border border-terminal-green/40'
                            : 'bg-zinc-800 text-zinc-400'
                      }`}>
                        {item.status}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!isDq ? (
                          <button
                            onClick={() => {
                              soundEngine.playStrikeAlarm();
                              onDisqualifyUser(item.id);
                            }}
                            className="p-1 text-terminal-red hover:bg-terminal-red/10 border border-terminal-red/40 hover:border-terminal-red transition-all"
                            title="Force Disqualify"
                          >
                            <UserX className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              soundEngine.playSuccess();
                              onResetStrikes(item.id);
                            }}
                            className="p-1 text-terminal-green hover:bg-terminal-green/10 border border-terminal-green/40 hover:border-terminal-green transition-all"
                            title="Pardon / Clear Strikes"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </TerminalBox>
    </div>
  );
}
