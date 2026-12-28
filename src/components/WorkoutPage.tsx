import { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, Repeat, Sparkles, X, Minus, Plus, AlertTriangle } from 'lucide-react';
import {
  PhaseId,
  DayId,
  SetLog,
  ExerciseSessionLog,
  WorkoutSession,
  ALL_VARIATIONS_BY_ID,
  getActiveExercises
} from '../data/workouts';
import {
  getExercise3DSpec,
  loadPreferredSex,
  savePreferredSex,
  type Exercise3DMistake
} from '../data/exercise3d';
import type { Sex } from '../player';
import ExerciseCanvas3D from './ExerciseCanvas3D';
import RestTimer from './RestTimer';
import StepGuideModal from './StepGuideModal';
import { sounds } from '../utils/audio';
import { getSmartOverloadGuidance } from '../utils/progression';

interface WorkoutPageProps {
  day: DayId;
  phase: PhaseId;
  restOverride: number;
  isDark: boolean;
  sessions: WorkoutSession[];
  customSwaps: Record<string, string>;
  altSlotIds: string[];
  onSwapExercise: (slotId: string, newVariationId: string) => void;
  onCompleteWorkout: (loggedExercises: ExerciseSessionLog[]) => void;
  onCancel: () => void;
}

export default function WorkoutPage({
  day,
  phase,
  restOverride,
  isDark,
  sessions,
  customSwaps,
  altSlotIds,
  onSwapExercise,
  onCompleteWorkout,
  onCancel
}: WorkoutPageProps) {
  const activePlan = getActiveExercises(day, phase, customSwaps, altSlotIds);
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlot = activePlan[currentIndex] || activePlan[0];
  const variation = currentSlot.variation;
  const spec3D = getExercise3DSpec(variation.id);

  // Map of slotId -> SetLog[]
  const [sessionSets, setSessionSets] = useState<Record<string, SetLog[]>>({});
  const [activeSetIdx, setActiveSetIdx] = useState(0);

  // Interactive 3D viewer state
  const [sex, setSex] = useState<Sex>(() => loadPreferredSex());
  const [selectedMuscle, setSelectedMuscle] = useState(0);
  const [activeMistake, setActiveMistake] = useState<Exercise3DMistake | null>(null);
  const [showWrongForm, setShowWrongForm] = useState(true);

  const [showRest, setShowRest] = useState(false);
  const [showSteps, setShowSteps] = useState(false);
  const [showSwapModal, setShowSwapModal] = useState(false);
  const [cueIndex, setCueIndex] = useState(0);

  const guidance = getSmartOverloadGuidance(variation, sessions);

  const handleChangeSex = (nextSex: Sex) => {
    setSex(nextSex);
    savePreferredSex(nextSex);
  };

  const handleSelectMuscle = (index: number) => {
    setActiveMistake(null);
    setSelectedMuscle(prev => (prev === index ? 0 : index));
  };

  const handleToggleMistake = (mistake: Exercise3DMistake) => {
    setSelectedMuscle(0);
    setActiveMistake(prev => {
      if (prev?.id === mistake.id) return null;
      setShowWrongForm(true);
      return mistake;
    });
  };

  // Initialize sets for current slot if not already initialized
  useEffect(() => {
    setSessionSets(prev => {
      const existing = prev[currentSlot.slotId];
      if (existing && existing.length === variation.sets) {
        return prev;
      }
      const g = getSmartOverloadGuidance(variation, sessions);
      return {
        ...prev,
        [currentSlot.slotId]: g.prefillSets
      };
    });
    setActiveSetIdx(0);
    setCueIndex(0);
    setSelectedMuscle(0);
    setActiveMistake(null);
    setShowWrongForm(true);
  }, [currentIndex, currentSlot.slotId, variation.id, variation.sets]);

  // Rotate form cues
  useEffect(() => {
    const interval = setInterval(() => {
      setCueIndex(prev => (prev + 1) % variation.cues.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [variation]);

  const currentSets: SetLog[] = sessionSets[currentSlot.slotId] || guidance.prefillSets;
  const focusedSet: SetLog = currentSets[activeSetIdx] || currentSets[0] || {
    setNumber: 1,
    weight: 0,
    reps: '8',
    rpe: 7,
    completed: false
  };

  const updateFocusedSetField = (patch: Partial<SetLog>) => {
    setSessionSets(prev => {
      const list = [...(prev[currentSlot.slotId] || guidance.prefillSets)];
      // Update active set and also propagate weight to subsequent uncompleted sets for convenience
      list[activeSetIdx] = { ...list[activeSetIdx], ...patch };
      if (patch.weight !== undefined) {
        for (let i = activeSetIdx + 1; i < list.length; i++) {
          if (!list[i].completed) {
            list[i] = { ...list[i], weight: patch.weight };
          }
        }
      }
      return { ...prev, [currentSlot.slotId]: list };
    });
  };

  const handleSetCircleTap = (index: number) => {
    setActiveSetIdx(index);
    const list = [...currentSets];
    const target = list[index];
    if (!target) return;

    if (!target.completed) {
      sounds.playTick();
      list[index] = {
        ...target,
        completed: true,
        completedAt: new Date().toISOString()
      };
      setSessionSets(prev => ({ ...prev, [currentSlot.slotId]: list }));

      const nextUnfinished = list.findIndex((s, idx) => idx > index && !s.completed);
      if (nextUnfinished !== -1) {
        setActiveSetIdx(nextUnfinished);
      }

      const allDone = list.every(s => s.completed);
      if (!allDone) {
        setShowRest(true);
      }
    } else {
      list[index] = { ...target, completed: false };
      setSessionSets(prev => ({ ...prev, [currentSlot.slotId]: list }));
    }
  };

  const allSetsCompleted = currentSets.length > 0 && currentSets.every(s => s.completed);

  const handleNext = () => {
    if (currentIndex < activePlan.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Compile all logged exercises and save session
      const compiled: ExerciseSessionLog[] = activePlan.map(item => ({
        slotId: item.slotId,
        variationId: item.variation.id,
        name: item.variation.name,
        sets: sessionSets[item.slotId] || getSmartOverloadGuidance(item.variation, sessions).prefillSets
      }));
      sounds.playChime();
      onCompleteWorkout(compiled);
    }
  };

  const progressPct = ((currentIndex + (allSetsCompleted ? 1 : 0)) / activePlan.length) * 100;
  const baseUrl = (import.meta as any).env.BASE_URL || '/';
  const stepIncrement = variation.lowerBody ? 5 : 2.5;

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-[var(--bg-app)] relative overflow-hidden">
      {/* Top Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--border-subtle)] z-10">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-500 ease-out"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <header className="px-6 pt-7 pb-3 flex items-center justify-between z-10">
        <button
          onClick={onCancel}
          className="p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft size={20} />
        </button>

        {/* Quick Exercise Stepper Dots */}
        <div className="flex items-center gap-2">
          {activePlan.map((item, idx) => {
            const setsForSlot = sessionSets[item.slotId] || [];
            const isSlotDone = setsForSlot.length > 0 && setsForSlot.every(s => s.completed);
            return (
              <button
                key={item.slotId}
                onClick={() => setCurrentIndex(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentIndex
                    ? 'w-6 bg-[var(--accent)]'
                    : isSlotDone
                    ? 'w-2 bg-[var(--accent)]/60'
                    : 'w-2 bg-[var(--border-subtle)]'
                }`}
                title={item.variation.name}
              />
            );
          })}
        </div>

        <div className="font-mono text-xs text-[var(--text-secondary)]">
          {day === 'ALT' ? 'Alt' : `Day ${day}`} · P{phase} · {currentIndex + 1}/{activePlan.length}
        </div>
      </header>

      {/* Main Content */}
      <div
        className={`flex-grow flex flex-col px-6 overflow-y-auto relative ${
          allSetsCompleted ? 'pb-28' : 'pb-6'
        }`}
      >
        {/* Interactive 3D Exercise Stage */}
        <ExerciseCanvas3D
          spec={spec3D}
          fallbackImageSrc={`${baseUrl}exercises/${variation.imageFolder}/0.jpg`}
          exerciseName={variation.name}
          patternLabel={currentSlot.pattern}
          isDark={isDark}
          pausedByOverlay={showRest || showSteps || showSwapModal}
          sex={sex}
          onChangeSex={handleChangeSex}
          selectedMuscle={selectedMuscle}
          onSelectMuscle={handleSelectMuscle}
          activeMistake={activeMistake}
          showWrongForm={showWrongForm}
          onToggleFormMode={setShowWrongForm}
          onClearMistake={() => setActiveMistake(null)}
        />

        {/* Title + Steps & Swap Buttons */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h2 className="text-2xl sm:text-3xl font-serif leading-tight text-[var(--text-primary)]">
            {variation.name}
          </h2>
          <div className="flex items-center gap-1.5 flex-shrink-0 mt-1">
            <button
              type="button"
              onClick={() => setShowSwapModal(true)}
              title="Swap Exercise"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--bg-card)] rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all"
            >
              <Repeat size={12} aria-hidden="true" />
              <span>Swap</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSteps(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-[var(--accent)] bg-[var(--bg-card)] rounded-full border border-[var(--border-subtle)] hover:border-[var(--accent)] transition-all shadow-2xs"
            >
              <BookOpen size={13} aria-hidden="true" />
              <span>Steps</span>
            </button>
          </div>
        </div>

        {/* Target Sets x Reps */}
        <div className="font-mono text-xs sm:text-sm text-[var(--text-secondary)] mb-2.5">
          {variation.sets} sets × {variation.reps} · RPE {variation.rpe}
        </div>

        {/* Interactive Muscle Highlight Pills */}
        {spec3D ? (
          <div
            role="group"
            aria-label="Highlight muscle"
            className="flex-shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 mb-2"
          >
            {spec3D.muscles.map((muscle, idx) => {
              const muscleIndex = idx + 1;
              const isSelected = selectedMuscle === muscleIndex;
              return (
                <button
                  key={muscle.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectMuscle(muscleIndex)}
                  className="flex-shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--accent)] aria-[pressed=true]:bg-[var(--accent)] aria-[pressed=true]:text-white aria-[pressed=true]:border-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] transition-colors"
                >
                  {muscle.name}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-1.5 mb-2.5">
            {variation.muscles.map(muscle => (
              <span
                key={muscle}
                className="text-[11px] px-2.5 py-1 bg-[var(--bg-card)] text-[var(--text-secondary)] rounded-full font-medium"
              >
                {muscle}
              </span>
            ))}
          </div>
        )}

        {/* Common Form Mistakes (live 3D comparison) */}
        {spec3D && spec3D.mistakes.length > 0 && (
          <div
            role="group"
            aria-label="Form mistakes"
            className="flex-shrink-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 mb-3"
          >
            {spec3D.mistakes.map(mistake => {
              const isActive = activeMistake?.id === mistake.id;
              return (
                <button
                  key={mistake.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleToggleMistake(mistake)}
                  className="flex-shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-mono text-[10px] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent)] aria-[pressed=true]:border-red-500/70 aria-[pressed=true]:bg-red-500/10 aria-[pressed=true]:text-red-600 dark:aria-[pressed=true]:text-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] transition-colors"
                >
                  <AlertTriangle size={10} aria-hidden="true" />
                  <span>{mistake.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Smart Progressive Overload Guidance Pill */}
        <div className="flex-shrink-0 mb-3 px-3.5 py-2 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center gap-2">
          <Sparkles size={13} className="text-[var(--accent)] flex-shrink-0" />
          <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
            {guidance.suggestedText}
          </span>
        </div>

        {/* Rotating Form Cue */}
        <div className="flex-shrink-0 min-h-[2.25rem] mb-3 flex items-center">
          <p className="text-base italic text-[var(--accent-sand)] transition-opacity duration-500">
            "{variation.cues[cueIndex]}"
          </p>
        </div>

        {/* Bottom Set Logger & Tactile Set Circles */}
        <div className="flex-shrink-0 mt-auto space-y-3">
          {/* Compact Inline Load / Reps / RPE Adjuster for Active Set */}
          <div className="px-3.5 py-2.5 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-[var(--text-secondary)]">
              Set {activeSetIdx + 1}
            </span>

            {/* Weight Stepper */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  updateFocusedSetField({
                    weight: Math.max(0, (focusedSet.weight || 0) - stepIncrement)
                  })
                }
                className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Minus size={11} />
              </button>
              <input
                type="number"
                min="0"
                step="2.5"
                value={focusedSet.weight || ''}
                onChange={e => updateFocusedSetField({ weight: Math.max(0, Number(e.target.value)) })}
                placeholder="BW"
                className="w-14 text-center bg-transparent font-mono text-xs font-semibold text-[var(--text-primary)] focus:outline-none"
              />
              <span className="font-mono text-[10px] text-[var(--text-secondary)] -ml-1 mr-0.5">
                lb
              </span>
              <button
                type="button"
                onClick={() =>
                  updateFocusedSetField({
                    weight: (focusedSet.weight || 0) + stepIncrement
                  })
                }
                className="w-6 h-6 rounded-full border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <Plus size={11} />
              </button>
            </div>

            <div className="h-4 w-px bg-[var(--border-subtle)]" />

            {/* Reps / Hold Input */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={focusedSet.reps}
                onChange={e => updateFocusedSetField({ reps: e.target.value })}
                className="w-11 text-center bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-lg py-0.5 font-mono text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
              <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                {variation.isTimed ? '' : 'reps'}
              </span>
            </div>

            <div className="h-4 w-px bg-[var(--border-subtle)]" />

            {/* RPE Selector */}
            <select
              value={focusedSet.rpe}
              onChange={e => updateFocusedSetField({ rpe: Number(e.target.value) })}
              className="bg-transparent font-mono text-[11px] text-[var(--text-secondary)] focus:outline-none"
            >
              {[6, 7, 7.5, 8, 8.5, 9, 9.5, 10].map(r => (
                <option key={r} value={r}>
                  RPE {r}
                </option>
              ))}
            </select>
          </div>

          {/* Signature Tactile Set Circles */}
          <div className="flex justify-between items-center gap-3">
            {currentSets.map((setItem, i) => {
              const isDone = setItem.completed;
              const isFocused = i === activeSetIdx;
              return (
                <button
                  key={i}
                  onClick={() => handleSetCircleTap(i)}
                  className={`flex-1 aspect-square rounded-full flex flex-col items-center justify-center transition-all ${
                    isDone
                      ? 'bg-[var(--accent)] text-white border-transparent scale-95 shadow-inner'
                      : isFocused
                      ? 'bg-transparent border-2 border-[var(--accent)] text-[var(--text-primary)]'
                      : 'bg-transparent border-2 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-sand)]'
                  }`}
                >
                  <span className="font-mono text-xs font-semibold">
                    {isDone ? '✓' : `S${i + 1}`}
                  </span>
                  <span className="font-mono text-[10px] opacity-85 mt-0.5">
                    {setItem.weight > 0 ? `${setItem.weight}×${setItem.reps}` : setItem.reps}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {allSetsCompleted && (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[var(--bg-app)] to-transparent via-[var(--bg-app)] flex justify-center pb-8 z-20">
          <button
            onClick={handleNext}
            className="w-full py-5 bg-[var(--text-primary)] text-[var(--bg-app)] font-sans font-medium text-lg rounded-full shadow-xl active:scale-[0.98] transition-transform"
          >
            {currentIndex < activePlan.length - 1 ? 'Next Exercise →' : 'Save & Complete Workout 🎉'}
          </button>
        </div>
      )}

      {showRest && (
        <RestTimer
          duration={restOverride || variation.rest}
          onComplete={() => setShowRest(false)}
        />
      )}

      {showSteps && (
        <StepGuideModal
          exerciseName={variation.name}
          imageFolder={variation.imageFolder}
          steps={variation.steps}
          onClose={() => setShowSteps(false)}
        />
      )}

      {/* Swap Exercise Modal */}
      {showSwapModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-[var(--bg-app)] border border-[var(--border-subtle)] rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
              <div>
                <div className="font-mono text-[10px] tracking-widest text-[var(--accent)] uppercase font-semibold">
                  Substitute Movement
                </div>
                <h3 className="font-serif text-xl text-[var(--text-primary)]">
                  Swap {variation.name}
                </h3>
              </div>
              <button
                onClick={() => setShowSwapModal(false)}
                className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto px-6 py-4 space-y-2">
              {Object.values(ALL_VARIATIONS_BY_ID).map(opt => {
                const isSelected = opt.id === variation.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onSwapExercise(currentSlot.slotId, opt.id);
                      setShowSwapModal(false);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                      isSelected
                        ? 'bg-[var(--accent)] text-white border-transparent'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <img
                      src={`${baseUrl}exercises/${opt.imageFolder}/0.jpg`}
                      alt={opt.name}
                      className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="min-w-0 flex-grow">
                      <div className="font-serif text-sm font-medium truncate">
                        {opt.name}
                      </div>
                      <div
                        className={`font-mono text-[10px] ${
                          isSelected ? 'text-white/80' : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {opt.sets} sets × {opt.reps} · {opt.muscles.join(', ')}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
