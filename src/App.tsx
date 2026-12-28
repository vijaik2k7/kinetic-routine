import { useState, useEffect } from 'react';
import SetupPage from './components/SetupPage';
import WorkoutPage from './components/WorkoutPage';
import HistoryModal from './components/HistoryModal';
import {
  PhaseId,
  DayId,
  ExerciseSessionLog,
  WorkoutSession,
  KineticAppState
} from './data/workouts';
import {
  AuthStatus,
  loadLocalState,
  saveLocalState,
  mergeStates,
  fetchAuthStatus,
  pullCloudState,
  pushCloudState
} from './utils/storage';

export default function App() {
  const [page, setPage] = useState<'setup' | 'workout'>('setup');
  const [showHistory, setShowHistory] = useState(false);

  const [day, setDay] = useState<DayId>(() => {
    const today = new Date().getDay();
    return today === 2 ? 'A' : today === 6 ? 'B' : 'A';
  });

  const [appState, setAppState] = useState<KineticAppState>(() => loadLocalState());
  const [auth, setAuth] = useState<AuthStatus>({ authenticated: false });
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'synced' | 'offline'>('idle');

  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('kinetic_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('kinetic_dark_mode', String(isDark));
    } catch {
      // ignore
    }
  }, [isDark]);

  // Initial Cloud Auth & Two-Way State Sync
  useEffect(() => {
    let mounted = true;
    (async () => {
      const status = await fetchAuthStatus();
      if (!mounted) return;
      setAuth(status);
      if (status.authenticated) {
        setSyncState('syncing');
        const remote = await pullCloudState();
        if (!mounted) return;
        if (remote) {
          const local = loadLocalState();
          const merged = mergeStates(local, remote);
          saveLocalState(merged);
          setAppState(merged);
          await pushCloudState(merged);
        } else {
          await pushCloudState(loadLocalState());
        }
        if (mounted) setSyncState('synced');
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persistState = async (updater: (prev: KineticAppState) => KineticAppState) => {
    setAppState(prev => {
      const next: KineticAppState = {
        ...updater(prev),
        updatedAt: new Date().toISOString()
      };
      saveLocalState(next);
      if (auth.authenticated) {
        setSyncState('syncing');
        pushCloudState(next).then(ok => {
          setSyncState(ok ? 'synced' : 'offline');
        });
      }
      return next;
    });
  };

  const setPhase = (p: PhaseId) => {
    persistState(prev => ({ ...prev, currentPhase: p }));
  };

  const setRestOverride = (r: number) => {
    persistState(prev => ({ ...prev, preferredRestSeconds: r }));
  };

  const handleSwapExercise = (slotId: string, newVariationId: string) => {
    persistState(prev => {
      if (day === 'ALT') {
        const idx = parseInt(slotId.replace('alt_', ''), 10);
        const nextAlt = [...(prev.altSlotIds || [])];
        if (!isNaN(idx) && idx >= 0 && idx < nextAlt.length) {
          nextAlt[idx] = newVariationId;
        }
        return { ...prev, altSlotIds: nextAlt };
      }
      const key = `${day}_${prev.currentPhase}_${slotId}`;
      return {
        ...prev,
        customSwaps: {
          ...prev.customSwaps,
          [key]: newVariationId
        }
      };
    });
  };

  const handleCompleteWorkout = (loggedExercises: ExerciseSessionLog[]) => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');

    const newSession: WorkoutSession = {
      id: `${Date.now()}`,
      date: `${yyyy}-${mm}-${dd}`,
      timestamp: now.toISOString(),
      day,
      phase: appState.currentPhase,
      exercises: loggedExercises
    };

    persistState(prev => ({
      ...prev,
      sessions: [newSession, ...prev.sessions]
    }));

    setPage('setup');
    setShowHistory(true);
  };

  const handleDeleteSession = (id: string) => {
    persistState(prev => ({
      ...prev,
      sessions: prev.sessions.filter(s => s.id !== id)
    }));
  };

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)] font-sans transition-colors duration-300">
      {page === 'setup' ? (
        <SetupPage
          day={day}
          setDay={setDay}
          phase={appState.currentPhase}
          setPhase={setPhase}
          restOverride={appState.preferredRestSeconds}
          setRestOverride={setRestOverride}
          onStart={() => setPage('workout')}
          isDark={isDark}
          toggleDark={() => setIsDark(!isDark)}
          sessions={appState.sessions}
          customSwaps={appState.customSwaps}
          altSlotIds={appState.altSlotIds}
          onOpenHistory={() => setShowHistory(true)}
          auth={auth}
          syncState={syncState}
        />
      ) : (
        <WorkoutPage
          day={day}
          phase={appState.currentPhase}
          restOverride={appState.preferredRestSeconds}
          isDark={isDark}
          sessions={appState.sessions}
          customSwaps={appState.customSwaps}
          altSlotIds={appState.altSlotIds}
          onSwapExercise={handleSwapExercise}
          onCompleteWorkout={handleCompleteWorkout}
          onCancel={() => setPage('setup')}
        />
      )}

      {showHistory && (
        <HistoryModal
          sessions={appState.sessions}
          onDeleteSession={handleDeleteSession}
          onClose={() => setShowHistory(false)}
        />
      )}
    </div>
  );
}
