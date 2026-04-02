import React, { useEffect, useState, useCallback } from 'react';
import api from '../../../HelperFunctions/api_wrapper';
import DashboardStatus from '../Common/DashboardStatus';
import StatsGrid from '../Common/StatsGrid';
import ActivityBarChart from '../Common/ActivityBarChart';
import TrafficLineChart from '../Common/TrafficLineChart';
import { getUserKPIs } from './UserKPIs';

const UserStatsView = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.get('/api/Stats/user');
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch user stats", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Global Status Screens
  if (loading || error || !stats) {
    return (
        <DashboardStatus 
            loading={loading} 
            error={error} 
            onRetry={fetchStats} 
            title={loading ? "Gathering Analytics..." : "Unable to load stats"}
            message={loading ? "Crunching the numbers for you." : "We couldn't fetch your dashboard data right now."}
        />
    );
  }

  // Get KPI data from external logic
  const statCards = getUserKPIs(stats);

  return (
    <div className="stats-view animate-fade-in">
      {/* 1. KPI Grid */}
      <StatsGrid cards={statCards} />

      <div className="charts-container">
        {/* 2. Activity Pulse */}
        <ActivityBarChart 
          data={stats.history} 
          title="Activity Pulse (Last 7 Days)" 
        />

        {/* 3. Traffic Volume */}
        <TrafficLineChart 
          data={stats.history} 
          title="Traffic Volume (Bytes)" 
        />
      </div>
    </div>
  );
};

export default UserStatsView;
