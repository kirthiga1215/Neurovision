import time
from datetime import datetime, timezone

import cv2
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient

from features import AttentionTracker
from models import predict_adhd, predict_stress

# ------------------- FastAPI App -------------------
app = FastAPI(title="Neurovision — Attention Monitoring API")

# ------------------- CORS (allow frontend on port 3000) -------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------- Constants -------------------
CAPTURE_DURATION_SEC = 30  # Duration of webcam capture (seconds)

# ------------------- MongoDB -------------------
client = MongoClient(
    "mongodb+srv://kirthigaaids_db_user:fDSMSKhaVSFOXFYn@cluster0.8tqv7yi.mongodb.net/"
)
db = client["neurovision"]
collection = db["screening_sessions"]


# ------------------- Helpers -------------------
def risk_level(probability: float) -> str:
    """Classify probability into Low / Moderate / High."""
    if probability < 0.3:
        return "Low"
    elif probability < 0.6:
        return "Moderate"
    else:
        return "High"


# ------------------- API Endpoints -------------------

@app.get("/start")
def start_screening():
    """
    1. Capture webcam for ~30 seconds
    2. Build (30, 7) feature sequence via AttentionTracker
    3. Predict ADHD & Stress probabilities (PyTorch LSTM)
    4. Store results + raw sequence in MongoDB
    5. Return probabilities and risk levels
    """
    # Thread-safe: fresh tracker per request
    tracker = AttentionTracker()

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        raise HTTPException(status_code=500, detail="Cannot open webcam")

    start = time.time()

    try:
        # Capture slightly longer than 30s to guarantee 30 full 1-sec windows
        while time.time() - start < CAPTURE_DURATION_SEC + 1:
            ret, frame = cap.read()
            if not ret:
                break
            tracker.process_frame(frame)
    finally:
        cap.release()
        # Flush any remaining partial 1-second window
        tracker.flush()
        tracker.close()

    # ---- Retrieve the (30, 7) sequence ----
    sequence = tracker.get_sequence()
    if sequence is None:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Insufficient data: collected {len(tracker.sequence_buffer)} "
                f"seconds of the required 30."
            ),
        )

    # ---- LSTM Predictions ----
    adhd_prob = predict_adhd(sequence)
    stress_prob = predict_stress(sequence)

    adhd_risk = risk_level(adhd_prob)
    stress_risk = risk_level(stress_prob)

    # ---- Store in MongoDB ----
    document = {
        "timestamp": datetime.now(timezone.utc),
        "sequence_data": sequence.tolist(),  # full 30×7 array
        "adhd_probability": round(adhd_prob, 4),
        "stress_probability": round(stress_prob, 4),
        "risk_summary": {
            "adhd_risk_level": adhd_risk,
            "stress_risk_level": stress_risk,
        },
    }

    try:
        collection.insert_one(document)
    except Exception as exc:
        # Log but don't block the response
        print(f"[MongoDB] Failed to insert document: {exc}")

    # ---- Return response ----
    return {
        "adhd_probability": round(adhd_prob, 4),
        "stress_probability": round(stress_prob, 4),
        "adhd_risk_level": adhd_risk,
        "stress_risk_level": stress_risk,
    }


@app.get("/history")
def get_history():
    """Return the last 20 screening sessions from MongoDB (newest first)."""
    try:
        cursor = collection.find(
            {},
            {"sequence_data": 0},  # exclude heavy field
        ).sort("timestamp", -1).limit(20)

        results = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])
            doc["timestamp"] = doc["timestamp"].isoformat() if doc.get("timestamp") else None
            results.append(doc)
        return results
    except Exception as exc:
        print(f"[MongoDB] History query failed: {exc}")
        return []
