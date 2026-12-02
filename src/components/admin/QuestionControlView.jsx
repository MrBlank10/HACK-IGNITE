import React, { useState } from 'react';
import { HelpCircle, Code, CheckCircle, Tag, Eye, Filter } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { MASTER_QUESTIONS } from '../../data/mockQuestions';
import { soundEngine } from '../../utils/soundEngine';

export default function QuestionControlView() {
  const [selectedTheme, setSelectedTheme] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const filtered = MASTER_QUESTIONS.filter((q) => {
    if (selectedTheme !== 'ALL' && q.theme !== selectedTheme) return false;
    if (selectedCategory !== 'ALL' && q.category !== selectedCategory) return false;
    return true;
  });

  const toggleExpand = (id) => {
    soundEngine.playBlip();
    setExpandedId(prev => prev === id ? null : id);
  };

  return (
    <div className="space-y-4">
      {/* Category & Theme Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-blackout-card border border-blackout-border p-3 text-xs font-mono">
        {/* Theme Pills */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-zinc-500">THEME:</span>
          {['ALL', 'KOLLYWOOD', 'CRICKET'].map((t) => (
            <button
              key={t}
              onClick={() => {
                soundEngine.playBlip();
                setSelectedTheme(t);
              }}
              className={`px-2.5 py-1 border transition-colors ${
                selectedTheme === t
                  ? 'bg-terminal-green text-blackout-bg border-terminal-green font-bold'
                  : 'bg-blackout-surface text-zinc-400 border-blackout-border hover:text-terminal-green'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span className="text-zinc-500">CATEGORY:</span>
          {['ALL', 'QUICK_FIRE', 'GUESS_OUTPUT', 'DEBUG', 'LOGIC', 'FINAL_BOSS'].map((c) => (
            <button
              key={c}
              onClick={() => {
                soundEngine.playBlip();
                setSelectedCategory(c);
              }}
              className={`px-2 py-1 text-[11px] border transition-colors ${
                selectedCategory === c
                  ? 'bg-terminal-green text-blackout-bg border-terminal-green font-bold'
                  : 'bg-blackout-surface text-zinc-400 border-blackout-border hover:text-terminal-green'
              }`}
            >
              {c.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Questions List */}
      <TerminalBox 
        title="MASTER QUESTION REPOSITORY (AUTHORITATIVE SERVER POOL)" 
        badge={`${filtered.length} / 50 QUESTIONS`}
      >
        <div className="space-y-2.5">
          {filtered.map((q) => {
            const isExpanded = expandedId === q.id;
            return (
              <div
                key={q.id}
                className="bg-blackout-surface border border-blackout-border hover:border-terminal-dimGreen transition-colors rounded-sm overflow-hidden"
              >
                {/* Header row */}
                <div 
                  onClick={() => toggleExpand(q.id)}
                  className="p-3 flex items-center justify-between cursor-pointer select-none gap-2"
                >
                  <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
                    <span className="font-pixel text-[9px] sm:text-[10px] text-terminal-green text-glow flex-shrink-0">
                      {q.id}
                    </span>
                    <span className={`px-1.5 py-0.5 text-[8px] sm:text-[9px] font-pixel flex-shrink-0 ${
                      q.category === 'FINAL_BOSS' 
                        ? 'bg-terminal-red text-blackout-bg font-bold' 
                        : 'bg-blackout-card border border-terminal-green/30 text-terminal-dimGreen'
                    }`}>
                      {q.category.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-mono font-semibold text-zinc-200 truncate">
                      {q.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-zinc-500 hidden sm:inline">
                      {q.theme}
                    </span>
                    <button className="text-xs text-terminal-dimGreen hover:text-terminal-green">
                      {isExpanded ? '[-]' : '[+]'}
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-3.5 border-t border-blackout-border bg-blackout-darker/60 font-mono text-xs space-y-3">
                    <div className="text-zinc-200 text-sm">
                      {q.question}
                    </div>

                    {q.code && (
                      <pre className="p-3 bg-blackout-surface border border-terminal-green/20 text-terminal-green text-xs rounded-sm overflow-x-auto">
                        <code>{q.code}</code>
                      </pre>
                    )}

                    {/* Options list */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options.map((opt) => {
                        const isCorrect = opt.id === q.correctOption;
                        return (
                          <div
                            key={opt.id}
                            className={`p-2 border text-xs flex items-start gap-2 ${
                              isCorrect
                                ? 'bg-terminal-green/10 border-terminal-green text-terminal-green font-semibold'
                                : 'bg-blackout-surface border-blackout-border text-zinc-400'
                            }`}
                          >
                            <span className="font-pixel text-[10px]">{opt.id}:</span>
                            <span className="flex-1">{opt.text}</span>
                            {isCorrect && <CheckCircle className="w-3.5 h-3.5 text-terminal-green flex-shrink-0" />}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="p-2.5 bg-blackout-surface border-l-2 border-terminal-green text-[11px] text-zinc-400">
                      <span className="text-terminal-green font-semibold">LOGIC & PUNCHLINE: </span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </TerminalBox>
    </div>
  );
}
