import { useCallback, useEffect, useState } from 'react';
import { CookieUtils } from '@/lib/cookie-utils';
import { 
  UserStats, 
  StatsUpdate, 
  DashboardStats, 
  DEFAULT_STATS, 
  STATS_COOKIE_NAME 
} from '@/lib/types/stats';

export function useStats() {
  const [stats, setStats] = useState<UserStats>(DEFAULT_STATS);

  // Load stats from cookies on mount
  useEffect(() => {
    const savedStats = CookieUtils.getJSON<UserStats>(STATS_COOKIE_NAME, DEFAULT_STATS);
    setStats(savedStats);
  }, []);

  // Save stats to cookies whenever they change
  const saveStats = useCallback((newStats: UserStats) => {
    const updatedStats = {
      ...newStats,
      lastUpdated: new Date().toISOString(),
    };
    setStats(updatedStats);
    CookieUtils.setJSON(STATS_COOKIE_NAME, updatedStats);
  }, []);

  // Update stats with partial updates
  const updateStats = useCallback((update: StatsUpdate) => {
    setStats(currentStats => {
      const newStats = { ...currentStats };

      if (update.dumpsToAdd) {
        newStats.totalDumps += update.dumpsToAdd;
      }

      if (update.sizeToAdd) {
        newStats.totalSize += update.sizeToAdd;
      }

      if (update.activeEncryptions !== undefined) {
        newStats.activeEncryptions = update.activeEncryptions;
      }

      if (update.wasSuccess !== undefined) {
        newStats.totalAttempts += 1;
        if (update.wasSuccess) {
          newStats.totalSuccesses += 1;
        }
        // Calculate success rate
        newStats.successRate = newStats.totalAttempts > 0 
          ? Math.round((newStats.totalSuccesses / newStats.totalAttempts) * 100)
          : 100;
      }

      const updatedStats = {
        ...newStats,
        lastUpdated: new Date().toISOString(),
      };

      // Save to cookies
      CookieUtils.setJSON(STATS_COOKIE_NAME, updatedStats);
      return updatedStats;
    });
  }, []);

  // Convenience methods
  const incrementTotalDumps = useCallback((count = 1) => {
    updateStats({ dumpsToAdd: count });
  }, [updateStats]);

  const addToTotalSize = useCallback((sizeInBytes: number) => {
    updateStats({ sizeToAdd: sizeInBytes });
  }, [updateStats]);

  const setActiveEncryptions = useCallback((count: number) => {
    updateStats({ activeEncryptions: count });
  }, [updateStats]);

  const recordSuccess = useCallback(() => {
    updateStats({ wasSuccess: true });
  }, [updateStats]);

  const recordFailure = useCallback(() => {
    updateStats({ wasSuccess: false });
  }, [updateStats]);

  const resetStats = useCallback(() => {
    saveStats(DEFAULT_STATS);
  }, [saveStats]);

  // Format stats for dashboard display
  const formatSize = useCallback((bytes: number): string => {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  }, []);

  const getDashboardStats = useCallback((): DashboardStats => {
    return {
      totalDumps: stats.totalDumps,
      totalSize: formatSize(stats.totalSize),
      activeEncryptions: stats.activeEncryptions,
      successRate: stats.successRate,
    };
  }, [stats, formatSize]);

  return {
    stats,
    updateStats,
    incrementTotalDumps,
    addToTotalSize,
    setActiveEncryptions,
    recordSuccess,
    recordFailure,
    resetStats,
    getDashboardStats,
  };
}