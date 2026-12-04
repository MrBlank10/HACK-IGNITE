import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Zap, AlertTriangle } from 'lucide-react';
import TerminalBox from '../common/TerminalBox';
import ResultTransition from './ResultTransition';
import FinalBossCinematic from './FinalBossCinematic';
import { soundEngine } from '../../utils/soundEngine';

export default function ArenaScreen({
  questions = [],
  currentIndex = 0,
  strikes = 0,
  userScore = 0,
  onAnswerSubmit,
  onTimeout,
  onNextQuestion,
  onComplete
}) {
  const currentQuestion = questions[currentIndex];
  const questionDuration = currentIndex === 14 ? 20.0 : 15.0;
  const [timeLeft, setTimeLeft] = useState(questionDuration);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [showResultTransition, setShowResultTransition] = useState(false);
  const [showBossCinematic, setShowBossCinematic] = useState(currentIndex === 14);

  const isEmergency = timeLeft <= 3.0 && timeLeft > 0 && !isAnswered;
  const timerRef = useRef(null);
  const emergencySirenActive = useRef(false);
  const lastWholeSecRef = useRef(questionDuration);

  // Trigger Final Boss cinematic whenever entering Q15 (index 14)
  useEffect(() => {
    setShowBossCinematic(currentIndex === 14);
  }, [currentIndex]);

  // Initialize and run countdown purely inside interval (15s standard, 20s Final Boss)
  useEffect(() => {
    if (showBossCinematic || !currentQuestion) return;

    setTimeLeft(questionDuration);
    setIsAnswered(false);
    setSelectedOption(null);
    setShowResultTransition(false);
    setLastResult(null);
    lastWholeSecRef.current = questionDuration;
    emergencySirenActive.current = false;

    const interval = 100; // 100ms ticks
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 0.1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return +(prev - 0.1).toFixed(1);
      });
    }, interval);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      emergencySirenActive.current = false;
      soundEngine.stopSiren();
    };
  }, [currentIndex, showBossCinematic, currentQuestion]);

  const handleTimeout = useCallback(() => {
    if (isAnswered || !currentQuestion) return;
    setIsAnswered(true);
    soundEngine.playError();

    const result = {
      isCorrect: false,
      isTimeout: true,
      basePoints: 0,
      speedBonus: 0,
      totalPoints: 0,
      explanation: currentQuestion?.explanation || "Time expired before submission."
    };

    setLastResult(result);
    setShowResultTransition(true);
    if (onTimeout) onTimeout(result);
  }, [isAnswered, currentQuestion, onTimeout]);

  // Handle ticks, emergency siren, and timeout safely outside state updater
  useEffect(() => {
    if (showBossCinematic || isAnswered || !currentQuestion) return;

    if (timeLeft > 0) {
      const wholeSec = Math.ceil(timeLeft);
      if (wholeSec !== lastWholeSecRef.current) {
        lastWholeSecRef.current = wholeSec;
        soundEngine.playTick(timeLeft <= 3.0);
      }
    }

    if (timeLeft <= 3.0 && timeLeft > 0) {
      if (!emergencySirenActive.current) {
        emergencySirenActive.current = true;
        soundEngine.startSiren();
      }
    }

    if (timeLeft === 0) {
      emergencySirenActive.current = false;
      soundEngine.stopSiren();
      handleTimeout();
    }
  }, [timeLeft, isAnswered, showBossCinematic, currentQuestion, handleTimeout]);

  const handleOptionSelect = (optionId) => {
    if (isAnswered || timeLeft <= 0) return;

    clearInterval(timerRef.current);
    emergencySirenActive.current = false;
    soundEngine.stopSiren();

    setIsAnswered(true);
    setSelectedOption(optionId);

    const isCorrect = optionId === currentQuestion.correctOption;
    let basePoints = 0;
    let speedBonus = 0;

    if (isCorrect) {
      soundEngine.playSuccess();
      basePoints = 100;
      // Linear speed bonus: Up to 50 points based on remaining time out of questionDuration
      speedBonus = Math.round(50 * (timeLeft / questionDuration));
    } else {
      soundEngine.playError();
    }

    const totalPoints = basePoints + speedBonus;
    const result = {
      isCorrect,
      isTimeout: false,
      basePoints,
      speedBonus,
      totalPoints,
      explanation: currentQuestion.explanation
    };

    setLastResult(result);
    setShowResultTransition(true);
    onAnswerSubmit(result);
  };

  const advanceNext = useCallback(() => {
    setShowResultTransition(false);
    if (currentIndex + 1 < questions.length) {
      if (onNextQuestion) onNextQuestion();
    } else {
      onComplete();
    }
  }, [currentIndex, questions.length, onNextQuestion, onComplete]);

  if (!currentQuestion) {
    return <div className="p-8 text-center text-terminal-green">LOADING QUESTION DECK...</div>;
  }

  // Final Boss Entrance Cinematic
  if (showBossCinematic) {
    return <FinalBossCinematic onBossReady={() => setShowBossCinematic(false)} />;
  }

  // Speed Bonus projection
  const currentPotentialBonus = Math.max(0, Math.round(50 * (timeLeft / questionDuration)));

  return (
    <div className={`max-w-4xl mx-auto p-3 sm:p-5 transition-all duration-300 ${
      isEmergency ? 'emergency-mode' : ''
    }`}>
      {/* 2-Second Transition Modal */}
      {showResultTransition && lastResult && (
        <ResultTransition 
          result={lastResult} 
          onNextQuestion={advanceNext} 
        />
      )}

      {/* Arena Navigation & Score HUD */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono">
        {/* Question Counter & Category Badge */}
        <div className="flex items-center gap-2">
          <span className="font-pixel text-[11px] sm:text-xs text-terminal-green text-glow bg-blackout-card border border-terminal-green/40 px-2 py-1">
            Q {currentIndex + 1} / {questions.length}
          </span>
          <span className={`px-2 py-0.5 text-[10px] font-pixel uppercase ${
            currentQuestion.category === 'FINAL_BOSS' 
              ? 'bg-terminal-red text-blackout-bg font-bold animate-pulse' 
              : 'bg-blackout-surface text-terminal-dimGreen border border-blackout-border'
          }`}>
            {currentQuestion.category.replace('_', ' ')}
          </span>
          <span className="hidden xs:inline-block px-1.5 py-0.5 text-[10px] text-zinc-400 bg-blackout-card border border-blackout-border">
            {currentQuestion.theme}
          </span>
        </div>

        {/* Live Score & Potential Bonus */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-blackout-card border border-blackout-border px-2.5 py-1">
            <span className="text-zinc-500 text-[10px]">SCORE:</span>
            <span className="font-pixel text-xs text-terminal-green text-glow">{userScore}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-blackout-surface border border-terminal-green/30 px-2 py-1 text-terminal-dimGreen text-[11px]">
            <Zap className="w-3 h-3 text-terminal-green" />
            <span>BONUS: +{currentPotentialBonus}</span>
          </div>
        </div>
      </div>

      {/* Ten-Second Chronometer Header */}
      <div className={`mb-4 p-3 bg-blackout-card border transition-all ${
        isEmergency 
          ? 'border-terminal-red box-glow-red' 
          : 'border-blackout-border'
      }`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {isEmergency ? (
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 0.9 }}
                className="w-7 h-7 rounded-full bg-terminal-red/20 border border-terminal-red flex items-center justify-center shadow-red-alert"
                aria-label="Emergency Beacon"
              >
                <AlertTriangle className="w-4 h-4 text-terminal-red" />
              </motion.div>
            ) : (
              <Clock className="w-5 h-5 text-terminal-green" />
            )}
            <div>
              <div className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">
                {isEmergency ? 'EMERGENCY BEACON // CRITICAL TIME' : 'SERVER AUTHORITATIVE TIMER'}
              </div>
              <div className="text-xs text-zinc-500 font-mono hidden sm:block">
                Submitting preserves remaining speed bonus
              </div>
            </div>
          </div>

          {/* Big Digital Countdown */}
          <motion.div
            animate={isEmergency ? { scale: [1, 1.14, 1.04] } : { scale: 1 }}
            transition={isEmergency ? { repeat: Infinity, duration: 0.85 } : { duration: 0.15 }}
            className="text-right flex items-baseline gap-1 origin-right"
          >
            <div className={`font-pixel tracking-tighter ${
              isEmergency ? 'text-3xl sm:text-5xl text-terminal-red text-glow-red' : 'text-2xl sm:text-4xl text-terminal-green text-glow'
            }`}>
              {timeLeft.toFixed(1)}
            </div>
            <span className="font-pixel text-xs text-zinc-500">s</span>
          </motion.div>
        </div>

        {/* Linear Progress Bar */}
        <div className="mt-2.5 w-full h-2 bg-blackout-surface border border-zinc-800 overflow-hidden">
          <div
            className={`h-full transition-all duration-100 ${
              isEmergency ? 'bg-terminal-red shadow-red-alert' : 'bg-terminal-green shadow-terminal-glow'
            }`}
            style={{ width: `${(timeLeft / questionDuration) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Container */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22 }}
          className="pixel-transition"
        >
          <TerminalBox 
            title={`CHALLENGE // ${currentQuestion.title}`} 
            badge={currentQuestion.theme}
            isEmergency={isEmergency}
            isGlitch={isEmergency}
            className="mb-4"
          >
            {/* Question Text */}
            <h2 className="text-base sm:text-lg font-sans font-medium text-zinc-100 leading-snug sm:leading-relaxed mb-4">
              {currentQuestion.question}
            </h2>

            {/* Code Snippet Box (if present) */}
            {currentQuestion.code && (
              <div className="mb-5 bg-blackout-darker border border-terminal-green/30 rounded-sm overflow-x-auto shadow-inner">
                <div className="flex items-center justify-between px-3 py-1 bg-blackout-surface/80 border-b border-terminal-green/20 text-[11px] text-terminal-dimGreen font-mono select-none">
                  <span>python // snippet.py</span>
                  <span className="text-zinc-500">UTF-8</span>
                </div>
                <pre className="p-3 sm:p-4 text-xs sm:text-sm font-mono text-terminal-green leading-relaxed">
                  <code>{currentQuestion.code}</code>
                </pre>
              </div>
            )}

            {/* Option Grid (4 Big Accessible Buttons) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleOptionSelect(opt.id)}
                    disabled={isAnswered}
                    className={`group relative text-left p-3.5 sm:p-4 min-h-[56px] border transition-all duration-150 flex items-start gap-3 rounded-sm active:scale-[0.98] ${
                      isSelected
                        ? 'border-terminal-green bg-terminal-green/20 box-glow text-terminal-green'
                        : isEmergency
                          ? 'border-zinc-800 hover:border-terminal-red/80 bg-blackout-surface hover:bg-terminal-red/10 text-zinc-200'
                          : 'border-zinc-800 hover:border-terminal-green bg-blackout-surface hover:bg-terminal-green/10 text-zinc-200'
                    } ${isAnswered ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}`}
                  >
                    {/* Option Badge (A, B, C, D) */}
                    <span className={`w-8 h-8 flex-shrink-0 flex items-center justify-center font-pixel text-xs border transition-colors ${
                      isSelected
                        ? 'bg-terminal-green text-blackout-bg border-terminal-green font-bold shadow-terminal-glow'
                        : isEmergency
                          ? 'bg-blackout-card border-zinc-700 text-terminal-red group-hover:border-terminal-red'
                          : 'bg-blackout-card border-zinc-700 text-terminal-green group-hover:border-terminal-green'
                    }`}>
                      {opt.id}
                    </span>

                    {/* Option Text */}
                    <span className="font-mono text-xs sm:text-sm leading-normal pt-1 flex-1">
                      {opt.text}
                    </span>
                  </button>
                );
              })}
            </div>
          </TerminalBox>
        </motion.div>
      </AnimatePresence>

      {/* Emergency Mode Banner (Last 3s) */}
      {isEmergency && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-2.5 bg-terminal-red/20 border-2 border-terminal-red text-terminal-red font-mono text-xs flex items-center justify-center gap-2 shadow-red-alert text-center"
        >
          <AlertTriangle className="w-4 h-4 fill-current animate-bounce flex-shrink-0" />
          <span className="font-bold tracking-wider">
            RED EMERGENCY MODE ACTIVATED // SELECT OPTION BEFORE CHRONOMETER TERMINATION
          </span>
        </motion.div>
      )}
    </div>
  );
}
