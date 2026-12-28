# Kinetic Routine

A minimalist twice-weekly compound strength training companion & progression tracker. Built with the Anthropic beige & terracotta design language.

## Live Cloud Deployment

- **Google Cloud Run**: [https://kinetic-routine-809000701724.us-central1.run.app](https://kinetic-routine-809000701724.us-central1.run.app)
- **Cloud Sync Storage**: `gs://kinetic-routine-hackathon0215/kinetic_state.json` (isolated in `hackathon0215`, restricted to `vijaik2k7@gmail.com`, `$0/mo` scale-to-zero configuration)

## What It Does

**Page 1 — Setup & Daily Progress**:
- Pick your training day (**Day A**, **Day B**, or **Alternate / Off-Day Routine**), progression phase (**1–3**), and rest interval.
- **7-Day Streak Strip** & **Training History Modal** (sessions log, estimated 1RM best lifts, and 1-tap JSON backup export).
- **Cloud Sync** pill (`vijaik2k7@gmail.com`) with automatic two-way sync to Google Cloud Storage + offline-first `localStorage`.

**Page 2 — Guided Workout & Smart Overload**:
- **Factual Start / Peak Exercise Photos** (`0.jpg` & `1.jpg` from Free Exercise DB) for every individual phase variation—no synthetic AI illustrations.
- **Smart Progressive Overload Banner**: Prefills your last session's weights/reps and calculates today's target load/reps based on your prior RPE.
- **Inline Set Logger + Tactile Set Circles**: Adjust weight, reps/hold, and RPE per set and tap the set circle to complete and launch the circular rest timer.
- **Mid-Workout Exercise Swap**: Substitute any movement with an alternate variation on the fly.

## The 3-Phase Program

| Slot | Pattern | Phase 1: Foundation (Wk 1–4) | Phase 2: Overload (Wk 5–8) | Phase 3: Strength (Wk 9–12) |
|---|---|---|---|---|
| **Day A · 1** | Knee Dominant | Goblet Squat (`3×8–10`) | Barbell Back Squat (`3×6–8`) | Paused Barbell Back Squat (`4×4–6`) |
| **Day A · 2** | Horizontal Push | Flat DB Bench Press (`3×8–10`) | Barbell Bench Press (`3×6–8`) | Heavy Barbell / Incline Press (`4×4–6`) |
| **Day A · 3** | Horizontal Pull | Seated Cable / Inverted Row (`3×8–10`) | Chest-Supported DB Row (`3×8–10`) | Bent-Over / Pendlay Barbell Row (`4×6–8`) |
| **Day A · 4** | Hip Hinge | DB Romanian Deadlift (`2×8–10`) | Barbell Romanian Deadlift (`3×8–10`) | Heavy / Deficit Barbell RDL (`3×6–8`) |
| **Day A · 5** | Anterior Core | Hanging Knee Raise (`2×10–12`) | Hanging Straight Leg Raise (`3×10–12`) | Weighted Hanging Leg Raise (`3×8–10`) |
| **Day B · 1** | Primary Hinge | Trap Bar / DB Deadlift (`3×8–10`) | Conventional Barbell Deadlift (`3×5`) | Heavy Conventional Deadlift (`4×4–5`) |
| **Day B · 2** | Vertical Push | Seated DB Shoulder Press (`3×8–10`) | Standing Barbell OHP (`3×6–8`) | Heavy Standing Barbell OHP (`4×4–6`) |
| **Day B · 3** | Vertical Pull | Wide-Grip Lat Pulldown (`3×8–10`) | Bodyweight Pull-Up (`3×6–8`) | Weighted Pull-Up (`4×4–6`) |
| **Day B · 4** | Unilateral Leg | DB Walking / Reverse Lunge (`2×8–10/leg`) | DB Bulgarian Split Squat (`2×8–10/leg`) | Heavy Bulgarian Split Squat (`3×6–8/leg`) |
| **Day B · 5** | Anti-Extension Core | Forearm Plank Hold (`2×45s`) | Ab Wheel Rollout (`3×8–10`) | Weighted Plank / Ab Rollout (`3×60s`) |

## Stack

React · TypeScript · Vite · Tailwind CSS · Lucide Icons · Web Audio API · Python FastAPI · Google Cloud Run & Cloud Storage
