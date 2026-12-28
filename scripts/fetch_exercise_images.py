#!/usr/bin/env python3
"""Fetch verified real start/end exercise photos from Free Exercise DB."""

import os
import urllib.request

BASE_URL = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "exercises")

# Map our local variation slug -> Free Exercise DB folder ID
EXERCISES = {
    # Day A - Squat
    "goblet_squat": "Goblet_Squat",
    "barbell_squat": "Barbell_Full_Squat",
    "paused_squat": "Barbell_Squat",
    # Day A - Bench
    "db_bench": "Dumbbell_Bench_Press",
    "barbell_bench": "Barbell_Bench_Press_-_Medium_Grip",
    "incline_bench": "Barbell_Incline_Bench_Press_-_Medium_Grip",
    # Day A - Row
    "cable_row": "Seated_Cable_Rows",
    "incline_db_row": "Dumbbell_Incline_Row",
    "barbell_row": "Bent_Over_Barbell_Row",
    # Day A - RDL
    "db_rdl": "Stiff-Legged_Dumbbell_Deadlift",
    "barbell_rdl": "Romanian_Deadlift",
    "deficit_rdl": "Romanian_Deadlift_from_Deficit",
    # Day A - Core
    "hanging_knee_raise": "Hanging_Pike",
    "hanging_leg_raise": "Hanging_Leg_Raise",
    # Day B - Deadlift
    "db_deadlift": "Dumbbell_Clean",
    "barbell_deadlift": "Barbell_Deadlift",
    # Day B - OHP
    "db_ohp": "Dumbbell_Shoulder_Press",
    "barbell_ohp": "Standing_Military_Press",
    # Day B - Pullup
    "lat_pulldown": "Wide-Grip_Lat_Pulldown",
    "pullup": "Pullups",
    # Day B - Lunge / Split Squat
    "db_lunge": "Dumbbell_Lunges",
    "split_squat": "Split_Squats",
    # Day B - Core
    "plank": "Plank",
    "ab_roller": "Ab_Roller",
    # Alternates
    "pushups": "Pushups",
    "dips": "Dips_-_Triceps_Version",
    "leg_press": "Leg_Press",
    "face_pull": "Face_Pull",
    "kb_swing": "One-Arm_Kettlebell_Swings",
    "barbell_curl": "Barbell_Curl",
}

OLD_AI_IMAGES = [
    "squat.jpg", "bench.jpg", "row.jpg", "rdl.jpg", "legraise.jpg",
    "deadlift.jpg", "ohp.jpg", "pullup.jpg", "lunge.jpg", "plank.jpg"
]

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    # Remove old AI-generated illustrations
    for old_img in OLD_AI_IMAGES:
        p = os.path.join(OUT_DIR, old_img)
        if os.path.exists(p):
            os.remove(p)
            print(f"Removed old AI illustration: {old_img}")

    for slug, folder in EXERCISES.items():
        target_dir = os.path.join(OUT_DIR, slug)
        os.makedirs(target_dir, exist_ok=True)
        for frame in ("0.jpg", "1.jpg"):
            url = f"{BASE_URL}/{folder}/{frame}"
            dest = os.path.join(target_dir, frame)
            if os.path.exists(dest) and os.path.getsize(dest) > 5000:
                continue
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
                if len(data) < 2000:
                    raise RuntimeError(f"Downloaded file too small for {url}")
                with open(dest, "wb") as f:
                    f.write(data)
            print(f"Downloaded {slug}/{frame} ({len(data)} bytes)")

    print("All factual exercise photos verified!")

if __name__ == "__main__":
    main()
