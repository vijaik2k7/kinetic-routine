import { ExerciseVariation, SetLog, WorkoutSession } from '../data/workouts';

export interface OverloadGuidance {
  hasHistory: boolean;
  lastDate?: string;
  lastSummary?: string;
  suggestedText: string;
  prefillSets: SetLog[];
  bestE1RM?: number;
}

function parseDefaultReps(repsRange: string, isTimed?: boolean): string {
  if (isTimed) {
    return repsRange.replace(' hold', '');
  }
  // e.g. "8-10" -> "8", "8-10/leg" -> "8", "5" -> "5"
  const match = repsRange.match(/(\d+)/);
  return match ? match[1] : repsRange;
}

function parseMaxTargetReps(repsRange: string): number {
  const matches = repsRange.match(/(\d+)/g);
  if (!matches || matches.length === 0) return 8;
  return Number(matches[matches.length - 1]);
}

function parseDefaultRpe(rpeRange: string): number {
  const matches = rpeRange.match(/(\d+)/g);
  if (!matches || matches.length === 0) return 7;
  return Number(matches[0]);
}

export function calculateE1RM(weight: number, repsStr: string): number {
  if (!weight || weight <= 0) return 0;
  const reps = parseInt(repsStr, 10);
  if (isNaN(reps) || reps <= 0) return 0;
  if (reps === 1) return weight;
  // Epley formula
  return Math.round(weight * (1 + reps / 30));
}

export function getSmartOverloadGuidance(
  variation: ExerciseVariation,
  sessions: WorkoutSession[]
): OverloadGuidance {
  const defaultReps = parseDefaultReps(variation.reps, variation.isTimed);
  const defaultRpe = parseDefaultRpe(variation.rpe);

  // Find most recent completed session containing this variationId with at least 1 completed set
  let lastSession: WorkoutSession | undefined;
  let lastExSets: SetLog[] | undefined;
  let bestE1RM = 0;

  for (const session of sessions) {
    for (const ex of session.exercises) {
      if (ex.variationId === variation.id) {
        const doneSets = ex.sets.filter(s => s.completed);
        if (doneSets.length > 0) {
          if (!lastSession) {
            lastSession = session;
            lastExSets = doneSets;
          }
          for (const s of doneSets) {
            const e1rm = calculateE1RM(s.weight, s.reps);
            if (e1rm > bestE1RM) bestE1RM = e1rm;
          }
        }
      }
    }
  }

  if (!lastSession || !lastExSets || lastExSets.length === 0) {
    const prefillSets: SetLog[] = Array.from({ length: variation.sets }, (_, i) => ({
      setNumber: i + 1,
      weight: 0,
      reps: defaultReps,
      rpe: defaultRpe,
      completed: false
    }));

    return {
      hasHistory: false,
      suggestedText: variation.isBodyweight
        ? `Target: ${variation.sets} × ${variation.reps} @ RPE ${variation.rpe}`
        : `First log · Pick a crisp working load @ RPE ${variation.rpe}`,
      prefillSets
    };
  }

  // Analyze last session's top/average performance
  const topSet = lastExSets.reduce((best, cur) => (cur.weight >= best.weight ? cur : best), lastExSets[0]);
  const avgRpe = lastExSets.reduce((sum, s) => sum + (s.rpe || defaultRpe), 0) / lastExSets.length;
  const maxTargetReps = parseMaxTargetReps(variation.reps);
  const topRepsNum = parseInt(topSet.reps, 10) || parseInt(defaultReps, 10) || 8;

  const weightLabel = topSet.weight > 0 ? `${topSet.weight} lb × ${topSet.reps}` : `${topSet.reps}`;
  const lastSummary = `Last: ${weightLabel} @ RPE ${Math.round(avgRpe * 10) / 10}`;

  let suggestedWeight = topSet.weight;
  let suggestedReps = topSet.reps;
  let suggestedText = '';

  if (variation.isTimed) {
    suggestedText = `${lastSummary} · Aim +5–10s hold today`;
  } else if (topSet.weight > 0) {
    const increment = variation.lowerBody ? 5 : 2.5;
    if (avgRpe <= 7.5 && topRepsNum >= maxTargetReps) {
      suggestedWeight = topSet.weight + increment;
      suggestedReps = defaultReps;
      suggestedText = `${lastSummary} → Try ${suggestedWeight} lb × ${suggestedReps}`;
    } else if (avgRpe <= 8.5 && topRepsNum < maxTargetReps) {
      suggestedReps = String(topRepsNum + 1);
      suggestedText = `${lastSummary} → Try ${suggestedWeight} lb × ${suggestedReps}`;
    } else if (avgRpe <= 8 && topRepsNum >= maxTargetReps) {
      suggestedWeight = topSet.weight + increment;
      suggestedReps = defaultReps;
      suggestedText = `${lastSummary} → Try ${suggestedWeight} lb × ${suggestedReps}`;
    } else {
      suggestedText = `${lastSummary} → Hold ${suggestedWeight} lb & own the tempo`;
    }
  } else {
    // Bodyweight
    if (!isNaN(topRepsNum) && avgRpe <= 8) {
      suggestedReps = String(topRepsNum + 1);
      suggestedText = `${lastSummary} → Aim for ${suggestedReps} reps/set`;
    } else {
      suggestedText = `${lastSummary} → Match reps with strict form`;
    }
  }

  const prefillSets: SetLog[] = Array.from({ length: variation.sets }, (_, i) => {
    const prevSet = lastExSets![Math.min(i, lastExSets!.length - 1)];
    return {
      setNumber: i + 1,
      weight: suggestedWeight > 0 ? suggestedWeight : prevSet.weight,
      reps: suggestedReps || prevSet.reps || defaultReps,
      rpe: defaultRpe,
      completed: false
    };
  });

  return {
    hasHistory: true,
    lastDate: lastSession.date,
    lastSummary,
    suggestedText,
    prefillSets,
    bestE1RM: bestE1RM > 0 ? bestE1RM : undefined
  };
}

export function getWeeklyStreakStats(sessions: WorkoutSession[]) {
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  // Last 7 days (oldest to newest)
  const days: { dateStr: string; label: string; completed: boolean; dayType?: string }[] = [];
  const sessionByDate = new Map<string, WorkoutSession>();
  for (const s of sessions) {
    if (!sessionByDate.has(s.date)) {
      sessionByDate.set(s.date, s);
    }
  }

  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dStr = `${yyyy}-${mm}-${dd}`;
    const matched = sessionByDate.get(dStr);
    days.push({
      dateStr: dStr,
      label: dayNames[d.getDay()],
      completed: Boolean(matched),
      dayType: matched?.day
    });
  }

  // Count active weeks in a row (target: at least 1 workout per 7-day rolling window)
  const thisWeekCount = days.filter(d => d.completed).length;

  return {
    todayStr,
    days,
    thisWeekCount,
    totalSessions: sessions.length
  };
}
