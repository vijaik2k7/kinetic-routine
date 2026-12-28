import { useEffect, useId, useRef, useState } from 'react';
import { Pause, Play, X } from 'lucide-react';
import { ExercisePlayer, type Sex } from '../player';
import {
  DATA_CDN_URL,
  type Exercise3DMistake,
  type Exercise3DSpec
} from '../data/exercise3d';

interface ExerciseCanvas3DProps {
  spec: Exercise3DSpec | undefined;
  fallbackImageSrc: string;
  exerciseName: string;
  patternLabel: string;
  isDark: boolean;
  pausedByOverlay: boolean;
  sex: Sex;
  onChangeSex: (sex: Sex) => void;
  selectedMuscle: number;
  onSelectMuscle: (index: number) => void;
  activeMistake: Exercise3DMistake | null;
  showWrongForm: boolean;
  onToggleFormMode: (wrong: boolean) => void;
  onClearMistake: () => void;
}

const ACCENT_LIGHT = '#D97757';
const ACCENT_DARK = '#E07A5F';

export default function ExerciseCanvas3D({
  spec,
  fallbackImageSrc,
  exerciseName,
  patternLabel,
  isDark,
  pausedByOverlay,
  sex,
  onChangeSex,
  selectedMuscle,
  onSelectMuscle,
  activeMistake,
  showWrongForm,
  onToggleFormMode,
  onClearMistake
}: ExerciseCanvas3DProps) {
  const canvasId = useId();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<ExercisePlayer | null>(null);
  const onSelectMuscleRef = useRef(onSelectMuscle);
  onSelectMuscleRef.current = onSelectMuscle;

  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [slowMo, setSlowMo] = useState(false);

  // Mount a single WebGL ExercisePlayer instance for the stage's lifetime.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let player: ExercisePlayer;
    try {
      player = new ExercisePlayer(canvas, {
        data: DATA_CDN_URL,
        accent: isDark ? ACCENT_DARK : ACCENT_LIGHT,
        background: null,
        onMuscle: index => onSelectMuscleRef.current(index)
      });
    } catch {
      setStatus('fallback');
      return;
    }

    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
    // Theme updates are applied live via setColors below without recreating WebGL context.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync theme accent color live without reloading clip.
  useEffect(() => {
    playerRef.current?.setColors(isDark ? ACCENT_DARK : ACCENT_LIGHT, null);
  }, [isDark]);

  // Load clip whenever exercise or body sex changes.
  useEffect(() => {
    const player = playerRef.current;
    if (!spec || !player) {
      setStatus('fallback');
      return;
    }

    let active = true;
    const clipKey = `${spec.clipId}:${sex}`;
    setStatus(prev => (prev === 'ready' ? 'ready' : 'loading'));

    player
      .load(
        spec.clipId,
        sex,
        spec.muscles.map(m => m.share)
      )
      .then(loaded => {
        if (!active || !loaded) return;
        player.speed = slowMo ? 0.5 : 1;
        if (userPaused || pausedByOverlay) {
          player.pause();
        } else {
          player.play();
        }
        setLoadedKey(clipKey);
        setStatus('ready');
      })
      .catch(err => {
        if (!active) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setLoadedKey(null);
        setStatus('fallback');
      });

    return () => {
      active = false;
    };
    // Playback speed / pause are synced independently below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec?.clipId, sex]);

  // Sync play/pause state (respecting modal overlays to save GPU/battery).
  useEffect(() => {
    const player = playerRef.current;
    if (!player || status !== 'ready') return;
    if (userPaused || pausedByOverlay) {
      player.pause();
    } else {
      player.play();
    }
  }, [userPaused, pausedByOverlay, status]);

  // Sync playback speed.
  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    player.speed = slowMo ? 0.5 : 1;
  }, [slowMo]);

  // Sync muscle isolation once the current clip is loaded.
  useEffect(() => {
    const player = playerRef.current;
    if (!player || status !== 'ready' || !loadedKey) return;
    player.select(selectedMuscle);
  }, [selectedMuscle, status, loadedKey]);

  // Sync mistake comparison & good/wrong toggle once the current clip is loaded.
  useEffect(() => {
    const player = playerRef.current;
    if (!player || status !== 'ready' || !loadedKey) return;
    if (activeMistake) {
      player.compare(
        { id: activeMistake.id, region: activeMistake.region },
        showWrongForm
      );
    } else {
      player.compare(null);
    }
  }, [activeMistake, showWrongForm, status, loadedKey]);

  // Roving-tabindex fallback for horizontal toolbar when native focusgroup is unavailable.
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || 'focusGroup' in HTMLElement.prototype) return;

    const getItems = () =>
      Array.from(bar.querySelectorAll<HTMLButtonElement>('button[type="button"]'));

    const items = getItems();
    items.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    const onFocusIn = (e: FocusEvent) => {
      const current = getItems();
      const target = e.target as HTMLButtonElement | null;
      if (target && current.includes(target)) {
        current.forEach(btn => {
          btn.tabIndex = btn === target ? 0 : -1;
        });
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const current = getItems();
      const idx = current.indexOf(document.activeElement as HTMLButtonElement);
      if (idx === -1) return;
      const rtl = getComputedStyle(bar).direction === 'rtl';
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + (rtl ? -1 : 1) + current.length) % current.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx + (rtl ? 1 : -1) + current.length) % current.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = current.length - 1;
      if (nextIdx !== -1) {
        e.preventDefault();
        current[nextIdx].focus();
      }
    };

    bar.addEventListener('focusin', onFocusIn);
    bar.addEventListener('keydown', onKeyDown);
    return () => {
      bar.removeEventListener('focusin', onFocusIn);
      bar.removeEventListener('keydown', onKeyDown);
    };
  }, [status]);

  const show3D = status === 'ready';

  return (
    <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-sm mb-4 bg-[var(--bg-card)] flex-shrink-0 relative border border-[var(--border-subtle)] select-none">
      {/* Instant-load poster / offline fallback */}
      <img
        src={fallbackImageSrc}
        alt={exerciseName}
        className={`absolute inset-0 w-full h-full object-cover motion-safe:transition-opacity motion-safe:duration-300 ${
          show3D ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />

      {/* Interactive 3D WebGL stage */}
      <canvas
        id={canvasId}
        ref={canvasRef}
        aria-label={`Interactive 3D demonstration of ${exerciseName}`}
        className={`w-full h-full block touch-none cursor-grab active:cursor-grabbing motion-safe:transition-opacity motion-safe:duration-300 ${
          show3D ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Top-left pattern badge */}
      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-xs text-white font-mono text-[10px] pointer-events-none">
        {patternLabel}
      </div>

      {/* Top-right Wrong / Good form switch while inspecting a mistake */}
      {show3D && activeMistake && (
        <div
          role="group"
          aria-label="Form comparison"
          className="absolute top-3 right-3 flex items-center gap-1 bg-black/65 backdrop-blur-xs text-white rounded-full p-1 font-mono text-[10px]"
        >
          <button
            type="button"
            aria-pressed={showWrongForm}
            onClick={() => onToggleFormMode(true)}
            className="min-h-[24px] px-2.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white aria-[pressed=true]:bg-red-500 aria-[pressed=true]:text-white text-white/75"
          >
            Wrong
          </button>
          <button
            type="button"
            aria-pressed={!showWrongForm}
            onClick={() => onToggleFormMode(false)}
            className="min-h-[24px] px-2.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white aria-[pressed=true]:bg-emerald-500 aria-[pressed=true]:text-white text-white/75"
          >
            Good
          </button>
          <button
            type="button"
            onClick={onClearMistake}
            aria-label="Exit form comparison"
            title="Exit form comparison"
            className="min-w-[24px] min-h-[24px] flex items-center justify-center rounded-full text-white/75 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          >
            <X size={12} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Bottom-right accessible 3D controls toolbar */}
      {show3D && (
        <div
          ref={toolbarRef}
          role="toolbar"
          aria-label="3D view controls"
          aria-controls={canvasId}
          {...({ focusgroup: 'toolbar wrap' } as Record<string, string>)}
          className="absolute bottom-3 right-3 flex items-center gap-1 bg-black/65 backdrop-blur-xs text-white rounded-full p-1 font-mono text-[10px]"
        >
          <button
            type="button"
            onClick={() => setUserPaused(prev => !prev)}
            aria-label={userPaused ? 'Play 3D animation' : 'Pause 3D animation'}
            title={userPaused ? 'Play' : 'Pause'}
            className="min-w-[26px] min-h-[26px] flex items-center justify-center rounded-full text-white/90 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          >
            {userPaused ? (
              <Play size={12} aria-hidden="true" />
            ) : (
              <Pause size={12} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            aria-pressed={slowMo}
            aria-label="Half speed"
            title="Half speed"
            onClick={() => setSlowMo(prev => !prev)}
            className="min-w-[28px] min-h-[26px] px-2 rounded-full text-white/80 hover:text-white aria-[pressed=true]:bg-[var(--accent)] aria-[pressed=true]:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
          >
            0.5×
          </button>

          <span
            role="separator"
            aria-orientation="vertical"
            className="h-3.5 border-l border-white/25 mx-0.5"
          />

          <div role="group" aria-label="Body model" className="flex items-center gap-0.5">
            <button
              type="button"
              aria-pressed={sex === 'male'}
              aria-label="Male body model"
              title="Male"
              onClick={() => onChangeSex('male')}
              className="min-w-[26px] min-h-[26px] px-1.5 rounded-full text-white/75 hover:text-white aria-[pressed=true]:bg-[var(--accent)] aria-[pressed=true]:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              M
            </button>
            <button
              type="button"
              aria-pressed={sex === 'female'}
              aria-label="Female body model"
              title="Female"
              onClick={() => onChangeSex('female')}
              className="min-w-[26px] min-h-[26px] px-1.5 rounded-full text-white/75 hover:text-white aria-[pressed=true]:bg-[var(--accent)] aria-[pressed=true]:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white"
            >
              F
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
