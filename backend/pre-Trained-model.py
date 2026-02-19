import torch
import torch.nn as nn
import numpy as np
from torch.utils.data import Dataset, DataLoader

# -----------------------
# CUDA DEVICE
# -----------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using device:", device)

# -----------------------
# MOCK DATA GENERATOR
# -----------------------

def generate_normal_sequence():
    seq = []
    attention = 85
    for _ in range(30):
        blink = np.random.normal(1, 0.3)
        fixation = np.random.normal(0.30, 0.02)
        fixation_var = np.random.normal(0.001, 0.0005)
        velocity = np.random.normal(0.004, 0.001)
        velocity_var = np.random.normal(0.0001, 0.00005)
        attention += np.random.normal(0, 1)
        delta = np.random.normal(0, 1)

        seq.append([
            blink,
            fixation,
            fixation_var,
            velocity,
            velocity_var,
            attention,
            delta
        ])
    return np.array(seq), 0  # label 0 = normal


def generate_adhd_sequence():
    seq = []
    attention = 80
    for _ in range(30):
        blink = np.random.normal(3, 1)
        fixation = np.random.normal(0.15, 0.05)
        fixation_var = np.random.normal(0.02, 0.01)
        velocity = np.random.normal(0.009, 0.003)
        velocity_var = np.random.normal(0.003, 0.001)
        attention += np.random.normal(0, 8)
        delta = np.random.normal(0, 10)

        seq.append([
            blink,
            fixation,
            fixation_var,
            velocity,
            velocity_var,
            attention,
            delta
        ])
    return np.array(seq), 1  # label 1 = ADHD


# -----------------------
# DATASET CLASS
# -----------------------

class ADHDataset(Dataset):
    def __init__(self, n_samples=5000):
        self.data = []
        self.labels = []

        for _ in range(n_samples // 2):
            x, y = generate_normal_sequence()
            self.data.append(x)
            self.labels.append(y)

            x, y = generate_adhd_sequence()
            self.data.append(x)
            self.labels.append(y)

        self.data = torch.tensor(np.array(self.data), dtype=torch.float32)
        self.labels = torch.tensor(self.labels, dtype=torch.float32)

    def __len__(self):
        return len(self.labels)

    def __getitem__(self, idx):
        return self.data[idx], self.labels[idx]


# -----------------------
# LSTM MODEL
# -----------------------

class ADHDLSTM(nn.Module):
    def __init__(self):
        super(ADHDLSTM, self).__init__()

        self.lstm = nn.LSTM(input_size=7,
                            hidden_size=64,
                            num_layers=2,
                            batch_first=True,
                            dropout=0.3)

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


# -----------------------
# TRAINING
# -----------------------

dataset = ADHDataset()
loader = DataLoader(dataset, batch_size=64, shuffle=True)

model = ADHDLSTM().to(device)
criterion = nn.BCELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)

epochs = 1

for epoch in range(epochs):
    total_loss = 0
    for x, y in loader:
        x = x.to(device)
        y = y.to(device).unsqueeze(1)

        optimizer.zero_grad()
        outputs = model(x)
        loss = criterion(outputs, y)
        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"Epoch {epoch+1}, Loss: {total_loss:.4f}")

# -----------------------
# SAVE MODEL
# -----------------------

torch.save(model.state_dict(), "adhd_lstm_cuda.pth")
print("Model saved as adhd_lstm_cuda.pth")
