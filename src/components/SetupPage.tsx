import { Moon, Sun, History, Cloud, Check } from 'lucide-react';
import { PhaseId, DayId, PHASES, WorkoutSession, getActiveExercises } from '../data/workouts';
import { getWeeklyStreakStats } from '../utils/progression';
import { AuthStatus } from '../utils/storage';

interface SetupPageProps {
  day: DayId;
  setDay: (d: DayId) => void;
  phase: PhaseId;
  setPhase: (p: PhaseId) => void;
  restOverride: number;
  setRestOverride: (r: number) => void;
  onStart: () => void;
  isDark: boolean;
  toggleDark: () => void;
  sessions: WorkoutSession[];
  customSwaps: Record<string, string>;
  altSlotIds: string[];
  onOpenHistory: () => void;
  auth: AuthStatus;
  syncState: 'idle' | 'syncing' | 'synced' | 'offline';
}

export default function SetupPage({
  day,
  setDay,
  phase,
  setPhase,
  restOverride,
  setRestOverride,
  onStart,
  isDark,
  toggleDark,
  sessions,
  customSwaps,
  altSlotIds,
  onOpenHistory,
  auth,
  syncState
}: SetupPageProps) {
  const streak = getWeeklyStreakStats(sessions);
  const previewExercises = getActiveExercises(day, phase, customSwaps, altSlotIds);

  return (
    <div className="flex flex-col min-h-screen px-6 py-10 max-w-md mx-auto">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-5xl font-serif tracking-tight text-[var(--text-primary)]">
            Kinetic
            <div className="h-1 w-12 bg-[var(--accent)] mt-2 rounded-full"></div>
          </h1>
          <p className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)] mt-4">
            Twice-weekly compound strength
          </p>
        </div>

        <div className="flex items-center gap-1.5 mt-1">
          {auth.authenticated ? (
            <div
              title={`Signed in as ${auth.email} (${syncState})`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] font-mono text-[10px] text-[var(--text-secondary)]"
            >
              <Cloud size={12} className="text-[var(--accent)]" />
              <span>{syncState === 'syncing' ? 'Syncing…' : 'Synced'}</span>
            </div>
          ) : (
            <a
              href="/api/auth/login"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--accent)] font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Cloud size={12} />
              <span>Cloud Sync</span>
            </a>
          )}

          <button
            onClick={onOpenHistory}
            title="Workout History & PRs"
            className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors relative"
          >
            <History size={20} />
            {sessions.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--accent)] text-white font-mono text-[9px] flex items-center justify-center">
                {sessions.length}
              </span>
            )}
          </button>

          <button
            onClick={toggleDark}
            className="p-2 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </div>

      {/* 7-Day Activity & Streak Strip */}
      <div className="mb-8 px-4 py-3 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
            Last 7 Days
          </div>
          <div className="font-serif text-sm font-medium text-[var(--text-primary)] mt-0.5">
            {streak.thisWeekCount} / 2 target · {streak.totalSessions} total
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {streak.days.map(d => (
            <div key={d.dateStr} className="flex flex-col items-center gap-1">
              <div
                title={`${d.dateStr}${d.dayType ? ` (Day ${d.dayType})` : ''}`}
                className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] transition-all ${
                  d.completed
                    ? 'bg-[var(--accent)] text-white shadow-2xs'
                    : 'border border-[var(--border-subtle)] text-[var(--text-secondary)] opacity-60'
                }`}
              >
                {d.completed ? <Check size={11} /> : d.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-8 flex-grow">
        <section>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setDay('A')}
              className={`p-5 rounded-2xl text-left transition-all ${
                day === 'A'
                  ? 'bg-[var(--accent)] text-white shadow-lg scale-[1.02]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)]'
              }`}
            >
              <h3 className="font-mono text-xs opacity-80 mb-2">Tuesday</h3>
              <h2 className="font-serif text-2xl leading-tight mb-2">Day A</h2>
              <p className="text-sm opacity-90">Knee & Horizontal</p>
            </button>
            <button
              onClick={() => setDay('B')}
              className={`p-5 rounded-2xl text-left transition-all ${
                day === 'B'
                  ? 'bg-[var(--accent)] text-white shadow-lg scale-[1.02]'
                  : 'bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--border-subtle)]'
              }`}
            >
              <h3 className="font-mono text-xs opacity-80 mb-2">Saturday</h3>
              <h2 className="font-serif text-2xl leading-tight mb-2">Day B</h2>
              <p className="text-sm opacity-90">Hip & Vertical</p>
            </button>
          </div>

          <div className="mt-3 flex justify-center">
            <button
              onClick={() => setDay('ALT')}
              className={`px-4 py-1.5 rounded-full font-mono text-xs transition-all border ${
                day === 'ALT'
                  ? 'bg-[var(--accent)] text-white border-transparent shadow-xs'
                  : 'bg-transparent border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              + Alternate / Off-Day Routine
            </button>
          </div>
        </section>

        <section>
          <div className="flex gap-2 bg-[var(--bg-card)] p-1.5 rounded-full overflow-hidden">
            {PHASES.map(p => (
              <button
                key={p.id}
                onClick={() => setPhase(p.id)}
                className={`flex-1 py-3 px-2 rounded-full text-xs font-mono font-semibold transition-colors ${
                  phase === p.id
                    ? 'bg-white text-[var(--text-primary)] shadow-sm dark:bg-[#2A2A27]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
          <p className="text-center font-mono text-[11px] text-[var(--text-secondary)] mt-2.5">
            {PHASES.find(p => p.id === phase)?.weeks} · {PHASES.find(p => p.id === phase)?.desc}
          </p>
        </section>

        {/* Plan Preview Pill List */}
        <section className="px-4 py-3.5 rounded-2xl bg-[var(--bg-card)]/70 border border-[var(--border-subtle)]">
          <div className="flex items-center justify-between mb-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
              Today's Plan ({day === 'ALT' ? 'Alternate' : `Day ${day}`} · Phase {phase})
            </span>
            <span className="font-mono text-[10px] text-[var(--accent)]">
              {previewExercises.length} exercises
            </span>
          </div>
          <div className="space-y-1">
            {previewExercises.map((item, i) => (
              <div key={item.slotId} className="flex items-center justify-between text-xs">
                <span className="text-[var(--text-primary)] font-serif truncate">
                  {i + 1}. {item.variation.name}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-secondary)] flex-shrink-0 ml-2">
                  {item.variation.sets}×{item.variation.reps}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="font-mono text-xs text-center text-[var(--text-secondary)] mb-3">
            REST INTERVAL
          </h3>
          <div className="flex justify-center gap-4">
            {[30, 60, 90, 120].map(time => (
              <button
                key={time}
                onClick={() => setRestOverride(time)}
                className={`w-14 h-14 rounded-full flex items-center justify-center font-mono text-sm transition-all ${
                  restOverride === time
                    ? 'bg-[var(--text-primary)] text-[var(--bg-app)]'
                    : 'border border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {time}s
              </button>
            ))}
          </div>
        </section>
      </div>

      <button
        onClick={onStart}
        className="w-full mt-8 py-5 bg-[var(--accent)] text-white font-sans font-medium text-lg rounded-full shadow-lg hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        Begin Workout <span>→</span>
      </button>

      <footer className="mt-6 text-center text-[10px] font-mono text-[var(--text-secondary)] opacity-50">
        Kinetic · Compound Hypertrophy & Strength
      </footer>
    </div>
  );
}
