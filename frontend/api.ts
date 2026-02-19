// Backend API base URL — must use "localhost" to match the browser origin
export const API_BASE = "http://localhost:8002";

export interface ScreeningResult {
  adhd_probability: number;
  stress_probability: number;
  adhd_risk_level: string;
  stress_risk_level: string;
}

export interface HistoryEntry {
  _id: string;
  timestamp: string;
  adhd_probability: number;
  stress_probability: number;
  risk_summary: {
    adhd_risk_level: string;
    stress_risk_level: string;
  };
}

export async function startScreening(): Promise<ScreeningResult> {
  const res = await fetch(`${API_BASE}/start`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function getHistory(): Promise<HistoryEntry[]> {
  const res = await fetch(`${API_BASE}/history`);
  if (!res.ok) return [];
  return res.json();
}
