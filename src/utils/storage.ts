import { KineticAppState, WorkoutSession } from '../data/workouts';

const STORAGE_KEY = 'kinetic_routine_state_v2';
const LEGACY_SESSIONS_KEY = 'kinetic_routine_sessions';

export interface AuthStatus {
  authenticated: boolean;
  email?: string;
}

export function createDefaultState(): KineticAppState {
  // Migrate any legacy sessions if present
  let migratedSessions: WorkoutSession[] = [];
  try {
    const legacyRaw = localStorage.getItem(LEGACY_SESSIONS_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed)) {
        migratedSessions = parsed.map((old: any) => ({
          id: String(old.id || Date.now()),
          date: (old.timestamp || new Date().toISOString()).slice(0, 10),
          timestamp: old.timestamp || new Date().toISOString(),
          day: old.daySplit === 'Day B' ? 'B' : 'A',
          phase: (old.phase || 1) as 1 | 2 | 3,
          exercises: Array.isArray(old.exercises)
            ? old.exercises.map((ex: any) => ({
                slotId: ex.exerciseId || 'squat',
                variationId: ex.exerciseId || 'goblet_squat',
                name: ex.exerciseName || 'Exercise',
                sets: Array.isArray(ex.sets)
                  ? ex.sets.map((s: any, idx: number) => ({
                      setNumber: s.setNumber || idx + 1,
                      weight: Number(s.weightLbs || 0),
                      reps: String(s.repsCompleted || '8'),
                      rpe: Number(s.rpeAchieved || 7),
                      completed: Boolean(s.completed)
                    }))
                  : []
              }))
            : []
        }));
      }
    }
  } catch {
    // Ignore migration errors
  }

  return {
    version: 2,
    currentPhase: 1,
    preferredRestSeconds: 60,
    customSwaps: {},
    altSlotIds: ['goblet_squat', 'pushups', 'cable_row', 'kb_swing', 'plank'],
    sessions: migratedSessions,
    updatedAt: new Date(0).toISOString()
  };
}

export function loadLocalState(): KineticAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultState(),
      ...parsed,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
    };
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: KineticAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeStates(local: KineticAppState, remote: KineticAppState): KineticAppState {
  // Union of all sessions by id (newest version wins)
  const sessionMap = new Map<string, WorkoutSession>();
  for (const s of remote.sessions || []) {
    sessionMap.set(s.id, s);
  }
  for (const s of local.sessions || []) {
    sessionMap.set(s.id, s);
  }
  const mergedSessions = Array.from(sessionMap.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const localTime = new Date(local.updatedAt || 0).getTime();
  const remoteTime = new Date(remote.updatedAt || 0).getTime();
  const newer = localTime >= remoteTime ? local : remote;

  return {
    version: 2,
    currentPhase: newer.currentPhase || 1,
    preferredRestSeconds: newer.preferredRestSeconds || 60,
    customSwaps: { ...(remote.customSwaps || {}), ...(local.customSwaps || {}) },
    altSlotIds: newer.altSlotIds?.length ? newer.altSlotIds : local.altSlotIds,
    sessions: mergedSessions,
    updatedAt: new Date(Math.max(localTime, remoteTime, Date.now())).toISOString()
  };
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'include' });
    if (!res.ok) return { authenticated: false };
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return { authenticated: false };
    return await res.json();
  } catch {
    return { authenticated: false };
  }
}

export async function pullCloudState(): Promise<KineticAppState | null> {
  try {
    const res = await fetch('/api/state', { credentials: 'include' });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    const data = await res.json();
    if (!data || typeof data !== 'object') return null;
    return data as KineticAppState;
  } catch {
    return null;
  }
}

export async function pushCloudState(state: KineticAppState): Promise<boolean> {
  try {
    const res = await fetch('/api/state', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(state)
    });
    return res.ok;
  } catch {
    return false;
  }
}
