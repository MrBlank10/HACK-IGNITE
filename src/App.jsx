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
  const [currentScreen, setCurrentScreen] = useState(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
      ? 'ADMIN_LOGIN'
      : 'BOOTUP'
  );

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
  const [competitionStatus, setCompetitionStatus] = useState('LOBBY');
  const [participants, setParticipants] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  // Poll live arena status when student is in Lobby
  useEffect(() => {
    if (currentScreen !== 'LOBBY') return undefined;
    let active = true;
    const poll = async () => {
      try {
        const res = await fetch('/api/v1/arena/status', { credentials: 'include' });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (data.eventStatus) setCompetitionStatus(data.eventStatus);
        if (data.participantStatus === 'COMPLETED') {
          if (typeof data.participantScore === 'number') setUserScore(data.participantScore);
          setCurrentScreen('RESULTS');
        } else if (data.isDisqualified || data.participantStatus === 'DISQUALIFIED') {
          setCurrentScreen('DISQUALIFIED');
        }
      } catch {}
    };
    poll();
    const id = setInterval(poll, 3000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [currentScreen]);

  // Poll live admin dashboard data from Supabase
  const fetchAdminDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/admin/dashboard', { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.eventStatus) setCompetitionStatus(data.eventStatus);
      if (Array.isArray(data.participants)) setParticipants(data.participants);
      if (Array.isArray(data.incidents)) setIncidents(data.incidents);
    } catch {}
  }, []);

  useEffect(() => {
    if (currentScreen !== 'ADMIN_DASHBOARD' && currentScreen !== 'PROJECTOR') return undefined;
    fetchAdminDashboard();
    const id = setInterval(fetchAdminDashboard, 3000);
    return () => clearInterval(id);
  }, [currentScreen, fetchAdminDashboard]);

  // Poll live Hall of Fame / Leaderboard for students on Results, Leaderboard, or Ranks modal
  useEffect(() => {
    if (currentScreen !== 'RESULTS' && currentScreen !== 'LEADERBOARD' && !showLeaderboardModal) {
      return undefined;
    }
    let active = true;
    const fetchLb = async () => {
      try {
        const res = await fetch('/api/v1/arena/leaderboard', { credentials: 'include' });
        if (!res.ok || !active) return;
        const data = await res.json();
        if (Array.isArray(data.leaderboard)) setParticipants(data.leaderboard);
      } catch {}
    };
    fetchLb();
    const id = setInterval(fetchLb, 3000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [currentScreen, showLeaderboardModal]);

  // Initialize randomized 15-question deck on load
  useEffect(() => {
    setStudentDeck(generateStudentDeck());
  }, []);

  const lastViolationAtRef = React.useRef(0);

  // REAL ANTI-CHEAT WATCHDOG: Page Visibility API
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && currentScreen === 'ARENA') {
        const now = Date.now();
        if (now - lastViolationAtRef.current < 1500) return;
        lastViolationAtRef.current = now;
        triggerTabSwitchViolation('PAGE_VISIBILITY_HIDDEN (USER SWITCHED TAB/MINIMIZED)');
      }
    };

    const handleWindowBlur = () => {
      if (currentScreen === 'ARENA') {
        const now = Date.now();
        if (now - lastViolationAtRef.current < 1500) return;
        lastViolationAtRef.current = now;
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
    fetch('/api/v1/arena/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        addedPoints: result.totalPoints,
        status: currentQuestionIndex + 1 >= studentDeck.length ? 'COMPLETED' : 'ANSWERING'
      })
    }).catch(() => {});
  }, [currentUser, currentQuestionIndex, studentDeck.length, syncUserInRoster]);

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
          onSimulateCheat={null}
          onOpenLeaderboard={() => setShowLeaderboardModal(true)}
          onNavigate={(screen) => setCurrentScreen(screen)}
        />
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
            competitionStatus={competitionStatus}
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
            onBackToArena={() => setCurrentScreen('RESULTS')}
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
            onViewLeaderboard={() => setCurrentScreen('LEADERBOARD')}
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
            onUpdateStatus={async (nextStatus) => {
              setCompetitionStatus(nextStatus);
              try {
                await fetch('/api/v1/admin/event/status', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({ status: nextStatus })
                });
                fetchAdminDashboard();
              } catch {}
            }}
            participants={participants}
            incidents={incidents}
            onDisqualifyUser={async (id) => {
              try {
                await fetch(`/api/v1/admin/participants/${id}/review`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({ action: 'DISQUALIFY' })
                });
                fetchAdminDashboard();
              } catch {}
            }}
            onResetStrikes={async (id) => {
              try {
                await fetch(`/api/v1/admin/participants/${id}/review`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'include',
                  body: JSON.stringify({ action: 'CLEAR_STRIKES' })
                });
                fetchAdminDashboard();
              } catch {}
            }}
            onSimulateIncident={() => {
              triggerTabSwitchViolation('SIMULATED_TEST_INCIDENT');
            }}
            onSimulateScorePulse={simulateScorePulse}
            onClearHistory={async () => {
              try {
                const res = await fetch('/api/v1/admin/event/reset', {
                  method: 'POST',
                  credentials: 'include'
                });
                if (res.ok) {
                  const data = await res.json();
                  setCompetitionStatus(data.eventStatus || 'LOBBY');
                  if (Array.isArray(data.participants)) setParticipants(data.participants);
                  setIncidents([]);
                }
              } catch {}
            }}
            onOpenProjector={() => setCurrentScreen('PROJECTOR')}
            onLogout={async () => {
              await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
              setIsAdminAuth(false);
              setCurrentScreen('ADMIN_LOGIN');
            }}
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
