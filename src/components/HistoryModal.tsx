import { useState } from 'react';
import { X, Trash2, Download, TrendingUp, Calendar } from 'lucide-react';
import { WorkoutSession } from '../data/workouts';
import { calculateE1RM } from '../utils/progression';

interface HistoryModalProps {
  sessions: WorkoutSession[];
  onDeleteSession: (id: string) => void;
  onClose: () => void;
}

export default function HistoryModal({ sessions, onDeleteSession, onClose }: HistoryModalProps) {
  const [tab, setTab] = useState<'sessions' | 'prs'>('sessions');

  // Compute personal records per variation
  const prList = (() => {
    const map = new Map<string, { name: string; maxWeight: number; reps: string; e1rm: number; date: string }>();
    for (const s of sessions) {
      for (const ex of s.exercises) {
        for (const set of ex.sets) {
          if (!set.completed) continue;
          const e1rm = calculateE1RM(set.weight, set.reps);
          const current = map.get(ex.variationId);
          if (
            !current ||
            e1rm > current.e1rm ||
            (e1rm === current.e1rm && set.weight > current.maxWeight)
          ) {
            map.set(ex.variationId, {
              name: ex.name,
              maxWeight: set.weight,
              reps: set.reps,
              e1rm,
              date: s.date
            });
          }
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => b.e1rm - a.e1rm);
  })();

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinetic-routine-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity">
      <div
        className="w-full max-w-md bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        style={{ animation: 'fadeIn 0.25s ease-out' }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/50">
          <div>
            <div className="font-mono text-[10px] tracking-widest text-[var(--accent)] uppercase font-semibold mb-1">
              Progress Log · {sessions.length} {sessions.length === 1 ? 'Session' : 'Sessions'}
            </div>
            <h3 className="font-serif text-2xl text-[var(--text-primary)] font-medium">
              Training History
            </h3>
          </div>
          <div className="flex items-center gap-1">
            {sessions.length > 0 && (
              <button
                onClick={handleExport}
                title="Export JSON Backup"
                className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-card)]"
              >
                <Download size={18} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-card)]"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="px-6 pt-3 pb-2 flex gap-2 border-b border-[var(--border-subtle)]">
          <button
            onClick={() => setTab('sessions')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs transition-colors ${
              tab === 'sessions'
                ? 'bg-[var(--text-primary)] text-[var(--bg-app)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Calendar size={12} />
            <span>Sessions</span>
          </button>
          <button
            onClick={() => setTab('prs')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs transition-colors ${
              tab === 'prs'
                ? 'bg-[var(--text-primary)] text-[var(--bg-app)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <TrendingUp size={12} />
            <span>Best Lifts</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-grow overflow-y-auto px-6 py-4 space-y-3">
          {sessions.length === 0 ? (
            <div className="py-12 text-center font-mono text-xs text-[var(--text-secondary)]">
              No workouts logged yet. Complete a session to track your daily progression.
            </div>
          ) : tab === 'sessions' ? (
            sessions.map(session => (
              <div
                key={session.id}
                className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-[var(--accent)] text-white font-mono text-[10px] font-semibold">
                      {session.day === 'ALT' ? 'Alternate' : `Day ${session.day}`} · P{session.phase}
                    </span>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {session.date}
                    </span>
                  </div>
                  <button
                    onClick={() => onDeleteSession(session.id)}
                    className="p-1 text-[var(--text-secondary)] hover:text-red-500 transition-colors"
                    title="Delete session"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="space-y-1.5">
                  {session.exercises.map((ex, idx) => {
                    const done = ex.sets.filter(s => s.completed);
                    if (done.length === 0) return null;
                    return (
                      <div key={idx} className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-serif font-medium text-[var(--text-primary)] truncate">
                          {ex.name}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-secondary)] flex-shrink-0">
                          {done
                            .map(s => (s.weight > 0 ? `${s.weight}×${s.reps}` : `${s.reps}`))
                            .join(', ')}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            prList.map((pr, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between"
              >
                <div>
                  <h4 className="font-serif text-base font-medium text-[var(--text-primary)]">
                    {pr.name}
                  </h4>
                  <p className="font-mono text-[11px] text-[var(--text-secondary)]">
                    Top set: {pr.maxWeight > 0 ? `${pr.maxWeight} lb × ${pr.reps}` : pr.reps} · {pr.date}
                  </p>
                </div>
                {pr.e1rm > 0 && (
                  <div className="text-right">
                    <span className="block font-mono text-sm font-semibold text-[var(--accent)]">
                      {pr.e1rm} lb
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                      est. 1RM
                    </span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-card)]/30">
          <button
            onClick={onClose}
            className="w-full py-3 bg-[var(--text-primary)] text-[var(--bg-app)] font-sans font-medium text-sm rounded-full active:scale-[0.99] transition-transform"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
