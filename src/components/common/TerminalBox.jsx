import React from 'react';

export default function TerminalBox({ 
  title, 
  badge, 
  children, 
  className = '', 
  isEmergency = false,
  isGlitch = false
}) {
  return (
    <div 
      className={`relative bg-blackout-card border transition-all duration-300 rounded-sm ${
        isEmergency 
          ? 'border-terminal-red box-glow-red emergency-mode' 
          : 'border-blackout-border hover:border-terminal-dimGreen box-glow'
      } ${isGlitch ? 'glitch-active' : ''} ${className}`}
      data-text={title}
    >
      {/* Terminal Title Bar */}
      {(title || badge) && (
        <div className={`flex items-center justify-between px-3 py-1.5 border-b text-xs select-none ${
          isEmergency 
            ? 'bg-terminal-red/15 border-terminal-red text-terminal-red' 
            : 'bg-blackout-surface border-blackout-border text-terminal-dimGreen'
        }`}>
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-terminal-dimGreen animate-pulse"></span>
            <span className="font-mono tracking-wider font-semibold uppercase">{title}</span>
          </div>
          {badge && (
            <span className={`px-1.5 py-0.5 text-[10px] uppercase font-pixel tracking-tighter ${
              isEmergency 
                ? 'bg-terminal-red text-blackout-bg font-bold' 
                : 'bg-terminal-green/20 text-terminal-green border border-terminal-green/40'
            }`}>
              {badge}
            </span>
          )}
        </div>
      )}

      {/* Box Interior */}
      <div className="p-4 sm:p-5">
        {children}
      </div>

      {/* Retro Corner Accents */}
      <div className={`absolute top-0 left-0 w-1.5 h-1.5 border-t border-l ${isEmergency ? 'border-terminal-red' : 'border-terminal-green'}`}></div>
      <div className={`absolute top-0 right-0 w-1.5 h-1.5 border-t border-r ${isEmergency ? 'border-terminal-red' : 'border-terminal-green'}`}></div>
      <div className={`absolute bottom-0 left-0 w-1.5 h-1.5 border-b border-l ${isEmergency ? 'border-terminal-red' : 'border-terminal-green'}`}></div>
      <div className={`absolute bottom-0 right-0 w-1.5 h-1.5 border-b border-r ${isEmergency ? 'border-terminal-red' : 'border-terminal-green'}`}></div>
    </div>
  );
}
