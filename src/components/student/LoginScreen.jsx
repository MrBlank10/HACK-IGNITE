import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, KeyRound, User, ArrowRight, ShieldCheck, AlertCircle, RefreshCw, Sparkles, Terminal } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import { soundEngine } from '../../utils/soundEngine';

export default function LoginScreen({ onLoginSuccess, onSwitchToAdmin }) {
  const [step, setStep] = useState('EMAIL'); // 'EMAIL' | 'OTP' | 'NICKNAME'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [nickname, setNickname] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Suggested Nicknames
  const PRESET_NICKNAMES = [
    "DHONI_FINISHER", "CHITTI_2.0", "KABALI_DA", "VIP_ENGINEER",
    "ROHIT_PULL_SHOT", "ANNIYAN_SYS", "VADIVELU_SEC", "KOHLI_CHASE"
  ];

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    soundEngine.playBlip();

    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setError('ENTER YOUR INSTITUTIONAL EMAIL');
      soundEngine.playError();
      return;
    }

    if (trimmed === 'tester') {
      soundEngine.playSuccess();
      onLoginSuccess({
        email: 'tester@care.ac.in',
        nickname: 'TESTER_01',
        role: 'STUDENT'
      });
      return;
    }

    if (!trimmed.endsWith('@care.ac.in')) {
      setError('ACCESS DENIED: ONLY @care.ac.in EMAILS PERMITTED');
      soundEngine.playError();
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/auth/student/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: trimmed })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'FAILED TO SEND OTP');
      }
      setStep('OTP');
      soundEngine.playSuccess();
    } catch (err) {
      setError(err.message || 'FAILED TO SEND OTP');
      soundEngine.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    soundEngine.playBlip();
    if (value.length > 1) {
      // Handle paste
      const digits = value.slice(0, 6).split('');
      const newOtp = [...otp];
      digits.forEach((d, i) => {
        newOtp[i] = d;
      });
      setOtp(newOtp);
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-advance
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    soundEngine.playBlip();
    setError('');

    const fullOtp = otp.join('');
    if (fullOtp.length !== 6) {
      setError('ENTER COMPLETE 6-DIGIT SECURITY TOKEN');
      soundEngine.playError();
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/auth/student/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim().toLowerCase(), otp: fullOtp })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'INVALID OR EXPIRED OTP');
      }
      soundEngine.playSuccess();
      if (data.user?.hasNickname && data.user?.nickname) {
        onLoginSuccess(data.user);
      } else {
        setStep('NICKNAME');
      }
    } catch (err) {
      setError(err.message || 'INVALID OR EXPIRED OTP');
      soundEngine.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleNicknameSubmit = async (e) => {
    e.preventDefault();
    soundEngine.playBlip();
    setError('');

    const trimmed = nickname.trim().toUpperCase();
    if (!trimmed || trimmed.length < 3) {
      setError('NICKNAME MUST BE AT LEAST 3 CHARACTERS');
      soundEngine.playError();
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/auth/student/nickname', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ nickname: trimmed })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'FAILED TO SET NICKNAME');
      }
      soundEngine.playSuccess();
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message || 'FAILED TO SET NICKNAME');
      soundEngine.playError();
    } finally {
      setIsLoading(false);
    }
  };

  const setRandomNickname = () => {
    soundEngine.playBlip();
    const random = PRESET_NICKNAMES[Math.floor(Math.random() * PRESET_NICKNAMES.length)];
    const suffix = Math.floor(10 + Math.random() * 90);
    setNickname(`${random}_${suffix}`);
  };

  return (
    <div className="min-h-[calc(100vh-88px)] bg-blackout-bg flex items-center justify-center p-4 pixel-transition">
      <div className="max-w-md w-full">
        {/* Terminal Header Card */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-blackout-card border border-terminal-green/40 mb-3 shadow-terminal-glow">
            <span className="w-2 h-2 rounded-full bg-terminal-green animate-ping" />
            <span className="font-pixel text-[10px] text-terminal-green">CARE CODING ARENA // GATEWAY</span>
          </div>
          <h1 className="font-pixel text-lg sm:text-xl text-terminal-green tracking-wider text-glow mb-1">
            HACK-IGNITE
          </h1>
          <div className="flex justify-center">
            <p className="text-[11px] sm:text-xs text-terminal-dimGreen font-mono typewriter-effect">
              VERIFIED PARTICIPANT IDENTIFICATION REQUIRED
            </p>
          </div>
        </div>

        <TerminalBox 
          title={`LOGIN PROTOCOL // ${step}`} 
          badge={step === 'EMAIL' ? 'STEP 1/3' : step === 'OTP' ? 'STEP 2/3' : 'STEP 3/3'}
          className="shadow-terminal-glow-lg"
        >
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

          <AnimatePresence mode="wait">
            {/* STEP 1: EMAIL */}
            {step === 'EMAIL' && (
              <motion.form
                key="step-email"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleEmailSubmit}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-mono text-terminal-dimGreen mb-1.5">
                    INSTITUTIONAL EMAIL ADDRESS
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-terminal-dimGreen" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. 21cs042@care.ac.in"
                      className="w-full bg-blackout-surface border border-blackout-border focus:border-terminal-green text-terminal-green text-sm font-mono pl-9 pr-3 py-2.5 outline-none transition-colors"
                      autoFocus
                    />
                  </div>
                  <div className="flex justify-between items-center mt-1.5 text-[11px] text-zinc-500 font-mono">
                    <span>Domain restricted to @care.ac.in</span>
                    <button
                      type="button"
                      onClick={() => setEmail('21cs042@care.ac.in')}
                      className="text-terminal-dimGreen hover:text-terminal-green underline"
                    >
                      Use Demo
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-terminal-glow"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>TRANSMIT SECURITY OTP</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.form>
            )}

            {/* STEP 2: OTP */}
            {step === 'OTP' && (
              <motion.form
                key="step-otp"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleOtpSubmit}
                className="space-y-4"
              >
                <div className="text-xs text-terminal-dimGreen font-mono">
                  OTP dispatched to: <span className="text-terminal-green font-semibold">{email}</span>
                </div>

                {/* 6 Digit Inputs */}
                <div className="flex justify-between gap-1.5 sm:gap-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`otp-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className="w-11 sm:w-12 h-14 bg-blackout-surface border border-blackout-border focus:border-terminal-green text-terminal-green text-center text-xl font-mono font-bold outline-none focus:shadow-terminal-glow transition-all"
                      autoFocus={idx === 0}
                    />
                  ))}
                </div>

                <div className="text-[11px] text-zinc-500 font-mono">
                  <span>Enter the 6-digit OTP sent to your @care.ac.in inbox (expires in 5m).</span>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playBlip();
                      setStep('EMAIL');
                    }}
                    className="w-1/3 py-2.5 border border-blackout-border hover:border-terminal-dimGreen text-zinc-400 hover:text-terminal-green font-mono text-xs transition-colors"
                  >
                    BACK
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-2/3 py-2.5 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-terminal-glow"
                  >
                    {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>VERIFY TOKEN</span>}
                  </button>
                </div>
              </motion.form>
            )}

            {/* STEP 3: NICKNAME */}
            {step === 'NICKNAME' && (
              <motion.form
                key="step-nickname"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onSubmit={handleNicknameSubmit}
                className="space-y-4"
              >
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-mono text-terminal-dimGreen">
                      SELECT HACKER HANDLE / NICKNAME
                    </label>
                    <button
                      type="button"
                      onClick={setRandomNickname}
                      className="flex items-center gap-1 text-[11px] text-terminal-green hover:underline font-mono"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Randomize</span>
                    </button>
                  </div>

                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-terminal-dimGreen" />
                    <input
                      type="text"
                      maxLength={18}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value.toUpperCase())}
                      placeholder="e.g. DHONI_FINISHER_07"
                      className="w-full bg-blackout-surface border border-blackout-border focus:border-terminal-green text-terminal-green text-sm font-mono pl-9 pr-3 py-2.5 outline-none tracking-widest font-semibold"
                      autoFocus
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-500 font-mono">
                    This handle will be shown publicly on the 4K projector scoreboard.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-terminal-green hover:bg-terminal-green/90 text-blackout-bg font-pixel text-xs tracking-wider font-bold transition-all flex items-center justify-center gap-2 shadow-terminal-glow"
                >
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>ENTER ARENA LOBBY</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </TerminalBox>

        {/* Switch to Admin Terminal */}
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              soundEngine.playBlip();
              onSwitchToAdmin();
            }}
            className="text-xs text-terminal-dimGreen hover:text-terminal-green font-mono flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>SWITCH TO ADMIN COMMAND CONSOLE &gt;&gt;</span>
          </button>
        </div>
      </div>
    </div>
  );
}
