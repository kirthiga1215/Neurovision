import cv2
import mediapipe as mp
import numpy as np
import time
import math
from collections import deque


# ------------------- Utility Functions -------------------

def euclidean(p1, p2):
    """Euclidean distance between two MediaPipe landmarks."""
    return math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2)


def eye_aspect_ratio(landmarks):
    """Compute Eye Aspect Ratio (EAR) using 6 landmark points."""
    p1 = landmarks.landmark[33]
    p2 = landmarks.landmark[160]
    p3 = landmarks.landmark[158]
    p4 = landmarks.landmark[133]
    p5 = landmarks.landmark[153]
    p6 = landmarks.landmark[144]

    vertical1 = euclidean(p2, p6)
    vertical2 = euclidean(p3, p5)
    horizontal = euclidean(p1, p4)

    ear = (vertical1 + vertical2) / (2.0 * horizontal)
    return ear


def calculate_attention_score(blink_rate, fixation, velocity):
    """Penalty-based attention score (0–100)."""
    score = 100

    # Blink penalty
    if blink_rate > 30:
        score -= 20
    elif blink_rate < 6:
        score -= 10

    # Fixation penalty
    if fixation < 0.15:
        score -= 25
    elif fixation < 0.3:
        score -= 10

    # Velocity penalty
    if velocity > 0.01:
        score -= 20
    elif velocity > 0.006:
        score -= 10

    return max(score, 0)


# ------------------- Class-Based Attention Tracker -------------------

class AttentionTracker:
    """
    Encapsulates all per-session state for eye-tracking analysis.

    Pipeline:
        Frame → per-frame metrics → 1-second aggregation → 30-second sequence buffer

    The 1-second feature vector (7 values):
        [blink_count_sec, fixation_mean_sec, fixation_var_sec,
         velocity_mean_sec, velocity_var_sec,
         attention_mean_sec, attention_delta_sec]

    After 30 seconds the sequence_buffer holds shape (30, 7),
    ready for LSTM inference.
    """

    SMOOTHING_ALPHA = 0.7          # Exponential smoothing for gaze
    EAR_THRESHOLD = 0.20           # Blink detection threshold
    FIXATION_VELOCITY_THRESH = 0.004  # Below this → fixation
    WINDOW_SECONDS = 1.0           # Aggregation window length

    def __init__(self):
        # ---- MediaPipe FaceMesh (one instance per tracker) ----
        self.face_mesh = mp.solutions.face_mesh.FaceMesh(
            static_image_mode=False,
            max_num_faces=1,
            refine_landmarks=True,
        )

        # ---- Per-frame tracking state ----
        self.smoothed_gaze = None
        self.prev_gaze = None
        self.eye_closed = False
        self.fixation_start = None

        # ---- 1-second window accumulators ----
        self.window_start = time.time()
        self.window_blink_count = 0
        self.window_fixation_durations = []
        self.window_saccade_velocities = []
        self.window_attention_scores = []

        # ---- Previous-second attention (for delta) ----
        self.prev_attention_mean = None

        # ---- 30-second sequence buffer (REQUIREMENT 3) ----
        self.sequence_buffer: deque = deque(maxlen=30)

    # ----------------------------------------------------------
    #  PUBLIC: process one video frame
    # ----------------------------------------------------------
    def process_frame(self, frame):
        """
        Process a single BGR frame.

        Updates internal accumulators. When the current 1-second window
        elapses, a 7-value feature vector is computed and appended to
        the 30-second sequence buffer.
        """
        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        results = self.face_mesh.process(rgb)

        if results.multi_face_landmarks:
            landmarks = results.multi_face_landmarks[0]

            # -------- Blink Detection --------
            ear = eye_aspect_ratio(landmarks)
            if ear < self.EAR_THRESHOLD:
                if not self.eye_closed:
                    self.window_blink_count += 1
                    self.eye_closed = True
            else:
                self.eye_closed = False

            # -------- Gaze Center (midpoint of both eyes) --------
            left_eye = landmarks.landmark[33]
            right_eye = landmarks.landmark[263]
            raw_gaze = (
                (left_eye.x + right_eye.x) / 2,
                (left_eye.y + right_eye.y) / 2,
            )

            # -------- Exponential Smoothing --------
            if self.smoothed_gaze is None:
                self.smoothed_gaze = raw_gaze
            else:
                a = self.SMOOTHING_ALPHA
                self.smoothed_gaze = (
                    a * self.smoothed_gaze[0] + (1 - a) * raw_gaze[0],
                    a * self.smoothed_gaze[1] + (1 - a) * raw_gaze[1],
                )

            current_gaze = self.smoothed_gaze

            # -------- Saccade Velocity & Fixation Detection --------
            if self.prev_gaze is not None:
                dx = current_gaze[0] - self.prev_gaze[0]
                dy = current_gaze[1] - self.prev_gaze[1]
                velocity = math.sqrt(dx * dx + dy * dy)

                self.window_saccade_velocities.append(velocity)

                if velocity < self.FIXATION_VELOCITY_THRESH:
                    if self.fixation_start is None:
                        self.fixation_start = time.time()
                else:
                    if self.fixation_start is not None:
                        duration = time.time() - self.fixation_start
                        self.window_fixation_durations.append(duration)
                        self.fixation_start = None

            self.prev_gaze = current_gaze

            # -------- Per-frame attention score --------
            blink_rate_est = self.window_blink_count * 60  # rough instant estimate
            avg_fix = (
                np.mean(self.window_fixation_durations)
                if self.window_fixation_durations
                else 0
            )
            avg_vel = (
                np.mean(self.window_saccade_velocities)
                if self.window_saccade_velocities
                else 0
            )
            score = calculate_attention_score(blink_rate_est, avg_fix, avg_vel)
            self.window_attention_scores.append(score)

        # -------- Check if the 1-second window has elapsed --------
        elapsed = time.time() - self.window_start
        if elapsed >= self.WINDOW_SECONDS:
            self._flush_window()

    # ----------------------------------------------------------
    #  PRIVATE: aggregate the 1-second window
    # ----------------------------------------------------------
    def _flush_window(self):
        """
        Compute the 7-value feature vector for the completed 1-second
        window and append it to the sequence buffer.

        Features:
            0  blink_count_sec          – total blinks in this second
            1  fixation_mean_sec        – mean fixation duration
            2  fixation_var_sec         – variance of fixation durations
            3  velocity_mean_sec        – mean saccade velocity
            4  velocity_var_sec         – variance of saccade velocities
            5  attention_mean_sec       – mean attention score
            6  attention_delta_sec      – change from previous second
        """
        blink_count_sec = self.window_blink_count

        fixation_mean_sec = (
            float(np.mean(self.window_fixation_durations))
            if self.window_fixation_durations
            else 0.0
        )
        fixation_var_sec = (
            float(np.var(self.window_fixation_durations))
            if self.window_fixation_durations
            else 0.0
        )

        velocity_mean_sec = (
            float(np.mean(self.window_saccade_velocities))
            if self.window_saccade_velocities
            else 0.0
        )
        velocity_var_sec = (
            float(np.var(self.window_saccade_velocities))
            if self.window_saccade_velocities
            else 0.0
        )

        attention_mean_sec = (
            float(np.mean(self.window_attention_scores))
            if self.window_attention_scores
            else 0.0
        )

        # Delta from previous second's mean attention
        if self.prev_attention_mean is not None:
            attention_delta_sec = attention_mean_sec - self.prev_attention_mean
        else:
            attention_delta_sec = 0.0
        self.prev_attention_mean = attention_mean_sec

        # Append feature vector to sequence buffer
        feature_vector = [
            blink_count_sec,
            fixation_mean_sec,
            fixation_var_sec,
            velocity_mean_sec,
            velocity_var_sec,
            attention_mean_sec,
            attention_delta_sec,
        ]
        self.sequence_buffer.append(feature_vector)

        # Reset window accumulators for the next second
        self.window_start = time.time()
        self.window_blink_count = 0
        self.window_fixation_durations = []
        self.window_saccade_velocities = []
        self.window_attention_scores = []

    # ----------------------------------------------------------
    #  PUBLIC: flush any remaining partial window
    # ----------------------------------------------------------
    def flush(self):
        """Force-flush the current 1-second window (e.g. at end of capture)."""
        if (
            self.window_blink_count
            or self.window_fixation_durations
            or self.window_saccade_velocities
            or self.window_attention_scores
        ):
            self._flush_window()

    # ----------------------------------------------------------
    #  PUBLIC: retrieve the (30, 7) sequence for LSTM
    # ----------------------------------------------------------
    def get_sequence(self):
        """
        Return the 30-second feature sequence as a numpy array
        with shape (30, 7), or None if not enough data yet.
        """
        if len(self.sequence_buffer) >= 30:
            # Return the last 30 entries (in case there are more)
            return np.array(list(self.sequence_buffer)[-30:])
        return None

    # ----------------------------------------------------------
    #  Cleanup
    # ----------------------------------------------------------
    def close(self):
        """Release MediaPipe resources."""
        self.face_mesh.close()
