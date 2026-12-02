import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Shield, Key, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function AdminLogin({ onLoginSuccess, onSwitchToStudent }) {
  const [passkey, setPasskey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    soundEngine.playBlip();
    setError('');

    if (!passkey.trim()) {
      setError('ENTER ROOT ADMINISTRATIVE PASSKEY');
      soundEngine.playError();
      return;
    }

    setLoading(true);
    setTimeout(() => {
      // Demo passkey check
      if (passkey === 'admin' || passkey === 'CARE_ROOT_2026' || passkey === 'hackarena') {
        soundEngine.playSuccess();
        onLoginSuccess();
      } else {
        setLoading(false);
        setError('INVALID PASSKEY. ACCESS ATTEMPT LOGGED.');
        soundEngine.playError();
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-blackout-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-terminal-red/10 border border-terminal-red text-terminal-red text-xs font-mono mb-3 shadow-red-alert">
            <Lock className="w-3.5 h-3.5 text-terminal-red animate-pulse" />
            <span className="font-pixel text-[10px]">RESTRICTED OPS ZONE // LEVEL 5</span>
          </div>
          <h1 className="font-pixel text-lg sm:text-xl text-terminal-green tracking-wider text-glow mb-1">
            ADMIN COMMAND
          </h1>
          <p className="text-xs text-terminal-dimGreen font-mono">
            CARE HACK ARENA ORCHESTRATION CONSOLE
          </p>
        </div>

        <TerminalBox title="SECURITY AUTHENTICATION" badge="ROOT ACCESS" className="shadow-terminal-glow-lg">
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-2.5 bg-terminal-red/15 border border-terminal-red text-terminal-red text-xs font-mono flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-terminal-dimGreen mb-1.5">
                ADMINISTRATIVE KEY / PASSWORD
              </label>
              <div className="relative">
                <Key className="absolute left-3 top-3 w-4 h-4 text-terminal-dimGreen" />
                <input
                  type="password"
                  value={passkey}
                  onChange={(e) => setPasskey(e.target.value)}
                  placeholder="Enter passkey (e.g. admin)"
                  className="w-full bg-blackout-surface border border-blackout-border focus:border-terminal-green text-terminal-green text-sm font-mono pl-9 pr-3 py-2.5 outline-none tracking-widest"
                  autoFocus
                />
              </div>
              <div className="flex justify-between items-center mt-1.5 text-[11px] text-zinc-500 font-mono">
                <span>Default Demo Key: <b className="text-terminal-green">admin</b></span>
                <button
                  type="button"
                  onClick={() => setPasskey('admin')}
                  className="text-terminal-dimGreen hover:text-terminal-green underline"
                >
                  Fill Demo
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-terminal-glow"
            >
              <span>ACCESS OPS CONSOLE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </TerminalBox>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              soundEngine.playBlip();
              onSwitchToStudent();
            }}
            className="text-xs text-terminal-dimGreen hover:text-terminal-green font-mono flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>RETURN TO STUDENT PORTAL</span>
          </button>
        </div>
      </div>
    </div>
  );
}
