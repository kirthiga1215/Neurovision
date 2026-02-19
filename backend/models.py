"""
models.py — PyTorch LSTM model definitions and inference helpers.

Loads the ADHD and Stress LSTM models once at module level.
Provides predict_adhd() and predict_stress() for use in main.py.
"""

import os
import numpy as np
import torch
import torch.nn as nn

# ------------------- Device -------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ------------------- Model directory -------------------
MODEL_DIR = os.path.dirname(os.path.abspath(__file__))


# ------------------- ADHD LSTM Architecture -------------------
class ADHDLSTM(nn.Module):
    """Must match the architecture used during training (pre-Trained-model.py)."""

    def __init__(self):
        super(ADHDLSTM, self).__init__()
        self.lstm = nn.LSTM(
            input_size=7,
            hidden_size=64,
            num_layers=2,
            batch_first=True,
            dropout=0.3,
        )
        self.fc1 = nn.Linear(64, 32)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(32, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        out, _ = self.lstm(x)
        out = out[:, -1, :]  # last timestep
        out = self.relu(self.fc1(out))
        out = self.sigmoid(self.fc2(out))
        return out


# ------------------- Stress LSTM Architecture -------------------
class StressLSTM(nn.Module):
    """Must match the architecture used during training (stress_lstm.py)."""

    def __init__(self):
        super(StressLSTM, self).__init__()
        self.lstm = nn.LSTM(
            input_size=7,
            hidden_size=64,
            num_layers=2,
            batch_first=True,
            dropout=0.3,
        )
        self.fc1 = nn.Linear(64, 32)
        self.relu = nn.ReLU()
        self.fc2 = nn.Linear(32, 1)
        self.sigmoid = nn.Sigmoid()

    def forward(self, x):
        out, _ = self.lstm(x)
        out = out[:, -1, :]  # last timestep
        out = self.relu(self.fc1(out))
        out = self.sigmoid(self.fc2(out))
        return out


# ------------------- Load models once at import time -------------------
def _load_model(cls, filename):
    """Instantiate a model, load weights, set to eval mode."""
    path = os.path.join(MODEL_DIR, filename)
    if not os.path.exists(path):
        raise FileNotFoundError(f"Model file not found: {path}")

    model = cls()
    model.load_state_dict(
        torch.load(path, map_location=device, weights_only=True)
    )
    model.to(device)
    model.eval()
    return model


adhd_model = _load_model(ADHDLSTM, "adhd_lstm_cuda.pth")
stress_model = _load_model(StressLSTM, "stress_lstm_cuda.pth")

print(f"[models.py] ADHD & Stress LSTM models loaded on {device}")


# ------------------- Normalization -------------------
def normalize_sequence(seq: np.ndarray) -> np.ndarray:
    """
    Light normalization applied before inference.
    Input shape: (30, 7)

    Feature indices:
        0  blink_count_sec        → /5   (typical max ~5 blinks/sec)
        1  fixation_mean_sec      → kept (already small)
        2  fixation_var_sec       → kept
        3  velocity_mean_sec      → kept
        4  velocity_var_sec       → kept
        5  attention_mean_sec     → /100 (score is 0-100)
        6  attention_delta_sec    → /100
    """
    seq = seq.copy().astype(np.float32)
    seq[:, 0] = seq[:, 0] / 5.0       # blink count
    seq[:, 5] = seq[:, 5] / 100.0     # attention mean
    seq[:, 6] = seq[:, 6] / 100.0     # attention delta
    return seq


# ------------------- Prediction Functions -------------------
@torch.no_grad()
def predict_adhd(sequence_np: np.ndarray) -> float:
    """
    Predict ADHD probability from a (30, 7) numpy array.
    Returns a float in [0, 1].
    """
    normed = normalize_sequence(sequence_np)
    tensor = torch.tensor(normed, dtype=torch.float32).unsqueeze(0).to(device)
    prob = adhd_model(tensor).item()
    return prob


@torch.no_grad()
def predict_stress(sequence_np: np.ndarray) -> float:
    """
    Predict Stress probability from a (30, 7) numpy array.
    Returns a float in [0, 1].
    """
    normed = normalize_sequence(sequence_np)
    tensor = torch.tensor(normed, dtype=torch.float32).unsqueeze(0).to(device)
    prob = stress_model(tensor).item()
    return prob
