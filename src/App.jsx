import React, { useState, useEffect, useCallback } from 'react';
import { MotionConfig } from 'framer-motion';
import Header from './components/common/Header';
import LiveLeaderboardView from './components/common/LiveLeaderboardView';
import BootupScreen from './components/student/BootupScreen';
import LoginScreen from './components/student/LoginScreen';
import LobbyScreen from './components/student/LobbyScreen';
import ArenaScreen from './components/student/ArenaScreen';
import LiveLeaderboardModal from './components/student/LiveLeaderboardModal';
import DisqualifiedScreen from './components/student/DisqualifiedScreen';
import FinalResultsScreen from './components/student/FinalResultsScreen';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import ProjectorMode from './components/admin/ProjectorMode';

import { generateStudentDeck } from './data/mockQuestions';
import { INITIAL_PARTICIPANTS } from './data/mockParticipants';
import { INITIAL_INCIDENTS } from './data/mockIncidents';
import { soundEngine } from './utils/soundEngine';

export default function App() {
  // Navigation State
  // Modes: 'BOOTUP' | 'LOGIN' | 'LOBBY' | 'ARENA' | 'LEADERBOARD' | 'RESULTS' | 'DISQUALIFIED' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD' | 'PROJECTOR'
  const [currentScreen, setCurrentScreen] = useState('BOOTUP');

  // Student State
  const [currentUser, setCurrentUser] = useState({
    email: '21cs042@care.ac.in',
    nickname: 'CYBER_CHITTI_07',
    role: 'STUDENT',
    score: 0,
    strikes: 0
  });

  const [studentDeck, setStudentDeck] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [arenaKey, setArenaKey] = useState(0);
  const [userScore, setUserScore] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);

  // Admin & Global State
  const [competitionStatus, setCompetitionStatus] = useState('RUNNING');
  const [participants, setParticipants] = useState(INITIAL_PARTICIPANTS);
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  // Initialize randomized 15-question deck on load
  useEffect(() => {
    setStudentDeck(generateStudentDeck());
  }, []);

  // REAL ANTI-CHEAT WATCHDOG: Page Visibility API
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && currentScreen === 'ARENA') {
        triggerTabSwitchViolation('PAGE_VISIBILITY_HIDDEN (USER SWITCHED TAB/MINIMIZED)');
      }
    };

    const handleWindowBlur = () => {
      if (currentScreen === 'ARENA') {
        triggerTabSwitchViolation('WINDOW_BLUR (BROWSER FOCUS LOST)');
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [currentScreen, strikes]);

  // Anti-Cheat Violation Engine
  const triggerTabSwitchViolation = (reason = 'TAB_VISIBILITY_HIDDEN') => {
    const nextStrikes = strikes + 1;
    setStrikes(nextStrikes);
    soundEngine.playStrikeAlarm();

    const newIncident = {
      id: `INC-${Math.floor(8900 + Math.random() * 1000)}`,
      userId: currentUser?.email || 'usr_demo',
      nickname: currentUser?.nickname || 'DEMO_USER',
      timestamp: new Date().toLocaleTimeString(),
      violationType: reason,
      questionSeq: currentQuestionIndex + 1,
      strikeNumber: nextStrikes,
      actionTaken: nextStrikes >= 3 ? 'DISQUALIFIED (3 STRIKES)' : `QUESTION_VOIDED (STRIKE ${nextStrikes}/3)`,
      clientMetadata: `${navigator.userAgent.slice(0, 40)} / Active Window Lost`
    };

    setIncidents(prev => [newIncident, ...prev]);

    // Update participants list
    setParticipants(prev => prev.map(p => {
      if (p.nickname === currentUser?.nickname) {
        return {
          ...p,
          strikes: nextStrikes,
          status: nextStrikes >= 3 ? 'DISQUALIFIED' : p.status
        };
      }
      return p;
    }));

    if (nextStrikes >= 3) {
      setCurrentScreen('DISQUALIFIED');
    }
  };

  // Ensure active student user exists in participants roster for live leaderboard tracking
  const syncUserInRoster = useCallback((user, addedPoints = 0, qSeq = 0, nextStrikes = null) => {
    setParticipants((prev) => {
      const exists = prev.some((p) => p.nickname === user.nickname);
      let updated;
      if (exists) {
        updated = prev.map((p) => {
          if (p.nickname === user.nickname) {
            const strikesVal = nextStrikes !== null ? nextStrikes : p.strikes;
            return {
              ...p,
              score: p.score + addedPoints,
              currentQuestion: Math.max(p.currentQuestion, qSeq),
              strikes: strikesVal,
              status: strikesVal >= 3 ? 'DISQUALIFIED' : p.status
            };
          }
          return p;
        });
      } else {
        updated = [
          ...prev,
          {
            id: `usr_${Date.now()}`,
            nickname: user.nickname,
            email: user.email,
            score: addedPoints,
            currentQuestion: qSeq || 1,
            strikes: nextStrikes ?? 0,
            status: (nextStrikes ?? 0) >= 3 ? 'DISQUALIFIED' : 'ANSWERING',
            accuracy: 100,
            avgSpeedSec: 2.2,
            lastSeen: 'Just now'
          }
        ];
      }
      return updated.sort((a, b) => b.score - a.score);
    });
  }, []);

  // Simulate live rank movement across active participants
  const simulateScorePulse = useCallback(() => {
    setParticipants((prev) => {
      const prevRanks = new Map(prev.map((p, idx) => [p.id, idx]));
      const pulsed = prev.map((p) => {
        if (p.status === 'DISQUALIFIED' || p.strikes >= 3) return { ...p, rankDelta: 0 };
        if (Math.random() > 0.45) {
          const boost = Math.floor(100 + Math.random() * 48);
          return {
            ...p,
            score: p.score + boost,
            currentQuestion: Math.min(15, p.currentQuestion + (Math.random() > 0.5 ? 1 : 0))
          };
        }
        return p;
      });
      const sorted = [...pulsed].sort((a, b) => b.score - a.score);
      return sorted.map((p, newIdx) => ({
        ...p,
        rankDelta: (prevRanks.get(p.id) ?? newIdx) - newIdx
      }));
    });
  }, []);

  // Student Arena Handlers
  const handleAnswerSubmit = useCallback((result) => {
    setUserScore((prev) => prev + result.totalPoints);
    syncUserInRoster(currentUser, result.totalPoints, currentQuestionIndex + 1);
  }, [currentUser, currentQuestionIndex, syncUserInRoster]);

  const handleTimeout = useCallback(() => {
    syncUserInRoster(currentUser, 0, currentQuestionIndex + 1);
  }, [currentUser, currentQuestionIndex, syncUserInRoster]);

  const handleNextQuestion = useCallback(() => {
    setCurrentQuestionIndex((prev) => {
      if (prev + 1 < studentDeck.length) {
        return prev + 1;
      }
      setCurrentScreen('RESULTS');
      return prev;
    });
  }, [studentDeck.length]);

  const handleRestartStudentGame = () => {
    setStudentDeck(generateStudentDeck());
    setCurrentQuestionIndex(0);
    setArenaKey((k) => k + 1);
    setUserScore(0);
    setStrikes(0);
    setCurrentScreen('LOBBY');
  };

  const handleBootComplete = useCallback(() => {
    setCurrentScreen('LOGIN');
  }, []);

  const handleArenaComplete = useCallback(() => {
    setCurrentScreen('RESULTS');
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-blackout-bg text-terminal-green font-mono flex flex-col relative selection:bg-terminal-green selection:text-blackout-bg">
      {/* Retro CRT Scanline & Phosphor Vignette Overlays */}
      <div className="crt-overlay fixed inset-0 pointer-events-none z-30 opacity-75" />
      <div className="crt-vignette fixed inset-0 pointer-events-none z-30 opacity-60" />

      {/* Global Terminal Header (shown except during bootup or projector) */}
      {currentScreen !== 'BOOTUP' && currentScreen !== 'PROJECTOR' && (
        <Header
          role={currentScreen.startsWith('ADMIN') ? 'ADMIN' : 'STUDENT'}
          nickname={currentUser?.nickname}
          strikes={strikes}
          onSimulateCheat={currentScreen === 'ARENA' ? () => triggerTabSwitchViolation('SIMULATED_TAB_SWITCH') : null}
          onOpenLeaderboard={() => setShowLeaderboardModal(true)}
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
      )}

      {/* Quick Architecture / Presentation Nav Switcher (Hidden in Projector mode) */}
      {currentScreen !== 'PROJECTOR' && (
        <div className="z-40 bg-blackout-surface/90 border-b border-terminal-green/30 px-2 py-1 text-[10px] flex items-center justify-between overflow-x-auto gap-2 backdrop-blur no-scrollbar">
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="font-pixel text-[9px] text-terminal-dimGreen uppercase mr-1">SCREENS:</span>
            
            {/* Student screens */}
            <button
              onClick={() => setCurrentScreen('BOOTUP')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'BOOTUP' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Bootup
            </button>
            <button
              onClick={() => setCurrentScreen('LOGIN')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'LOGIN' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Login/OTP
            </button>
            <button
              onClick={() => setCurrentScreen('LOBBY')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'LOBBY' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Lobby
            </button>
            <button
              onClick={() => {
                setCurrentQuestionIndex(0);
                setArenaKey(k => k + 1);
                setCurrentScreen('ARENA');
              }}
              className={`px-1.5 py-0.5 border ${currentScreen === 'ARENA' && currentQuestionIndex === 0 ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Arena Q1
            </button>
            <button
              onClick={() => {
                setCurrentQuestionIndex(14); // Final Boss
                setArenaKey(k => k + 1);
                setCurrentScreen('ARENA');
              }}
              className={`px-1.5 py-0.5 border ${currentScreen === 'ARENA' && currentQuestionIndex === 14 ? 'bg-terminal-red text-blackout-bg font-bold' : 'border-terminal-red/50 text-terminal-red hover:bg-terminal-red/20'}`}
            >
              Final Boss (Q15)
            </button>
            <button
              onClick={() => setCurrentScreen('DISQUALIFIED')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'DISQUALIFIED' ? 'bg-terminal-red text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-red'}`}
            >
              Disqualified
            </button>
            <button
              onClick={() => setCurrentScreen('LEADERBOARD')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'LEADERBOARD' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Leaderboard
            </button>
            <button
              onClick={() => setCurrentScreen('RESULTS')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'RESULTS' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Podium Results
            </button>
          </div>

          {/* Admin Screens */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <span className="font-pixel text-[9px] text-zinc-500 uppercase mr-1">ADMIN:</span>
            <button
              onClick={() => setCurrentScreen('ADMIN_LOGIN')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'ADMIN_LOGIN' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Login
            </button>
            <button
              onClick={() => setCurrentScreen('ADMIN_DASHBOARD')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'ADMIN_DASHBOARD' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-blackout-border hover:text-terminal-green'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentScreen('PROJECTOR')}
              className={`px-1.5 py-0.5 border ${currentScreen === 'PROJECTOR' ? 'bg-terminal-green text-blackout-bg font-bold' : 'border-terminal-green text-terminal-green hover:bg-terminal-green/20'}`}
            >
              16:9 Projector
            </button>
          </div>
        </div>
      )}

      {/* Main View Switcher */}
      <main className="flex-1 relative z-10 flex flex-col">
        {/* 1. BOOTUP SCREEN */}
        {currentScreen === 'BOOTUP' && (
          <BootupScreen onComplete={handleBootComplete} />
        )}

        {/* 2. LOGIN / OTP / NICKNAME SCREEN */}
        {currentScreen === 'LOGIN' && (
          <LoginScreen
            onLoginSuccess={(user) => {
              setCurrentUser(user);
              syncUserInRoster(user, 0, 1, 0);
              setCurrentScreen('LOBBY');
            }}
            onSwitchToAdmin={() => setCurrentScreen('ADMIN_LOGIN')}
          />
        )}

        {/* 3. LOBBY SCREEN */}
        {currentScreen === 'LOBBY' && (
          <LobbyScreen
            user={currentUser}
            liveParticipantsCount={participants.length}
            onEnterArena={() => {
              setCurrentQuestionIndex(0);
              setArenaKey((k) => k + 1);
              setCurrentScreen('ARENA');
            }}
          />
        )}

        {/* 4. ARENA SCREEN (10s TIMER + QUESTIONS + EMERGENCY MODE) */}
        {currentScreen === 'ARENA' && (
          <ArenaScreen
            key={arenaKey}
            questions={studentDeck}
            currentIndex={currentQuestionIndex}
            strikes={strikes}
            userScore={userScore}
            onAnswerSubmit={handleAnswerSubmit}
            onTimeout={handleTimeout}
            onNextQuestion={handleNextQuestion}
            onComplete={handleArenaComplete}
          />
        )}

        {/* 5. STUDENT LIVE LEADERBOARD SCREEN */}
        {currentScreen === 'LEADERBOARD' && (
          <LiveLeaderboardView
            participants={participants}
            currentUser={currentUser}
            isAdmin={false}
            onSimulatePulse={simulateScorePulse}
            onBackToArena={() => setCurrentScreen('ARENA')}
          />
        )}

        {/* 6. DISQUALIFIED SCREEN */}
        {currentScreen === 'DISQUALIFIED' && (
          <DisqualifiedScreen
            user={currentUser}
            onReset={handleRestartStudentGame}
          />
        )}

        {/* 7. FINAL RESULTS & PODIUM */}
        {currentScreen === 'RESULTS' && (
          <FinalResultsScreen
            user={currentUser}
            userScore={userScore}
            totalAnswered={15}
            participants={participants}
            onPlayAgain={handleRestartStudentGame}
          />
        )}

        {/* 8. ADMIN LOGIN */}
        {currentScreen === 'ADMIN_LOGIN' && (
          <AdminLogin
            onLoginSuccess={() => {
              setIsAdminAuth(true);
              setCurrentScreen('ADMIN_DASHBOARD');
            }}
            onSwitchToStudent={() => setCurrentScreen('LOGIN')}
          />
        )}

        {/* 9. ADMIN DASHBOARD */}
        {currentScreen === 'ADMIN_DASHBOARD' && (
          <AdminDashboard
            competitionStatus={competitionStatus}
            onUpdateStatus={setCompetitionStatus}
            participants={participants}
            incidents={incidents}
            onDisqualifyUser={(id) => {
              setParticipants(prev => prev.map(p => p.id === id ? { ...p, strikes: 3, status: 'DISQUALIFIED' } : p));
            }}
            onResetStrikes={(id) => {
              setParticipants(prev => prev.map(p => p.id === id ? { ...p, strikes: 0, status: 'ANSWERING' } : p));
            }}
            onSimulateIncident={() => {
              triggerTabSwitchViolation('SIMULATED_TEST_INCIDENT');
            }}
            onSimulateScorePulse={simulateScorePulse}
            onOpenProjector={() => setCurrentScreen('PROJECTOR')}
            onLogout={() => setCurrentScreen('ADMIN_LOGIN')}
          />
        )}

        {/* 10. PROJECTOR MODE (16:9 FULLSCREEN) */}
        {currentScreen === 'PROJECTOR' && (
          <ProjectorMode
            participants={participants}
            competitionStatus={competitionStatus}
            onSimulatePulse={simulateScorePulse}
            onClose={() => setCurrentScreen('ADMIN_DASHBOARD')}
          />
        )}
      </main>

      {/* Live Leaderboard Modal Overlay */}
      {showLeaderboardModal && (
        <LiveLeaderboardModal
          participants={participants}
          currentUser={currentUser}
          onClose={() => setShowLeaderboardModal(false)}
        />
      )}
    </div>
    </MotionConfig>
  );
}
