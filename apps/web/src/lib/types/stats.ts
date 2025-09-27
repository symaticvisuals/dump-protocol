export interface UserStats {
  totalDumps: number;
  totalSize: number; // in bytes
  activeEncryptions: number;
  successRate: number; // percentage (0-100)
  totalAttempts: number; // for calculating success rate
  totalSuccesses: number; // for calculating success rate
  lastUpdated: string; // ISO timestamp
}

export interface StatsUpdate {
  dumpsToAdd?: number;
  sizeToAdd?: number;
  activeEncryptions?: number;
  wasSuccess?: boolean;
}

export interface DashboardStats {
  totalDumps: number;
  totalSize: string; // formatted string like "847.2 GB"
  activeEncryptions: number;
  successRate: number;
}

export const DEFAULT_STATS: UserStats = {
  totalDumps: 0,
  totalSize: 0,
  activeEncryptions: 0,
  successRate: 100,
  totalAttempts: 0,
  totalSuccesses: 0,
  lastUpdated: new Date().toISOString(),
};

export const STATS_COOKIE_NAME = 'secure-dump-stats';