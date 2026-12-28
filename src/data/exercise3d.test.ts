import { describe, it, expect, beforeEach } from 'vitest';
import { ALL_VARIATIONS_BY_ID, DAY_A_EXERCISES, DAY_B_EXERCISES, ALTERNATE_EXERCISES } from './workouts';
import {
  DATA_CDN_URL,
  EXERCISE_3D_MAP,
  getExercise3DSpec,
  loadPreferredSex,
  savePreferredSex
} from './exercise3d';

describe('exercise3d catalog mapping', () => {
  it('pins the CDN data URL to an immutable release tag', () => {
    expect(DATA_CDN_URL).toContain('@v2.0.2/data');
    expect(DATA_CDN_URL).not.toContain('@main');
  });

  it('maps every single variation in Day A, Day B, and Alternate exercises to a 3D clip', () => {
    const allIds = Object.keys(ALL_VARIATIONS_BY_ID);
    expect(allIds.length).toBeGreaterThanOrEqual(30);

    for (const id of allIds) {
      const spec = getExercise3DSpec(id);
      expect(spec, `Missing 3D mapping for "${id}"`).toBeDefined();
      expect(spec!.clipId).toMatch(/^[a-z0-9-]+$/);
      expect(spec!.muscles.length).toBeGreaterThan(0);
      for (const m of spec!.muscles) {
        expect(m.name.length).toBeGreaterThan(0);
        expect(m.share).toBeGreaterThan(0);
        expect(m.share).toBeLessThanOrEqual(1);
      }
      expect(spec!.mistakes.length).toBeGreaterThan(0);
      for (const mk of spec!.mistakes) {
        expect(mk.id.length).toBeGreaterThan(0);
        expect(mk.label.length).toBeGreaterThan(0);
        expect(mk.region.length).toBeGreaterThan(0);
      }
    }
  });

  it('has no orphaned keys in EXERCISE_3D_MAP', () => {
    for (const key of Object.keys(EXERCISE_3D_MAP)) {
      expect(ALL_VARIATIONS_BY_ID[key], `Orphan key "${key}"`).toBeDefined();
    }
  });

  it('covers all 3 phases for every Day A and Day B slot plus all alternates', () => {
    for (const slot of [...DAY_A_EXERCISES, ...DAY_B_EXERCISES]) {
      for (const phase of [1, 2, 3] as const) {
        expect(getExercise3DSpec(slot.phases[phase].id)).toBeDefined();
      }
    }
    for (const alt of ALTERNATE_EXERCISES) {
      expect(getExercise3DSpec(alt.id)).toBeDefined();
    }
  });

  it('returns undefined for unknown exercise IDs', () => {
    expect(getExercise3DSpec('does_not_exist')).toBeUndefined();
  });
});

describe('preferred body sex persistence', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    (globalThis as unknown as { localStorage: Storage }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
      clear: () => store.clear(),
      key: () => null,
      length: 0
    };
  });

  it('defaults to male and persists female selection', () => {
    expect(loadPreferredSex()).toBe('male');
    savePreferredSex('female');
    expect(loadPreferredSex()).toBe('female');
    savePreferredSex('male');
    expect(loadPreferredSex()).toBe('male');
  });
});
