import React, { useEffect, useState, useCallback, useMemo } from 'react';
import api from '../../../HelperFunctions/api_wrapper';
import DashboardStatus from '../Common/DashboardStatus';
import StatsGrid from '../Common/StatsGrid';
import ActivityBarChart from '../Common/ActivityBarChart';
import TrafficLineChart from '../Common/TrafficLineChart';
import { getAdminKPIs } from './AdminKPIs';
import AdminHeader from './AdminHeader';

const AdminStatsView = () => {
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchAdminStats = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await api.get('/api/Stats/admin');
      const rawHistory = data.history || [];

      // Sanitize Data
      const cleanHistory = rawHistory.map(day => ({
          date: day.date,
          dailyUploads: day.dailyUploads || 0,
          dailyDownloads: day.dailyDownloads || 0,
          totalUploadedBytes: day.totalUploadedBytes || 0,
          totalDownloadedBytes: day.totalDownloadedBytes || 0
      }));

      setHistoryData(cleanHistory);
    } catch (err) {
      console.error("Failed to fetch admin stats", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAdminStats();
  }, [fetchAdminStats]);

  // Calculate Aggregates for KPIs
  const totals = useMemo(() => {
    if (!historyData.length) return { uploads: 0, downloads: 0, traffic: 0, avgTraffic: 0 };

    const t = historyData.reduce((acc, day) => {
      acc.uploads += day.dailyUploads;
      acc.downloads += day.dailyDownloads;
      acc.traffic += day.totalUploadedBytes + day.totalDownloadedBytes;
      return acc;
    }, { uploads: 0, downloads: 0, traffic: 0 });

    return {
      ...t,
      avgTraffic: t.traffic / 7
    };
  }, [historyData]);

  // Global Status Screens
  if (loading || error) {
    return (
        <DashboardStatus 
            loading={loading} 
            error={error} 
            onRetry={fetchAdminStats} 
            title={loading ? "System Check..." : "Global Access Failed"}
            message={loading ? "Analyzing platform activity across all users." : "We couldn't retrieve the global system statistics."}
        />
    );
  }

  // Get KPI data from external logic
  const statCards = getAdminKPIs(totals);

  return (
    <div className="stats-view animate-fade-in">
      
      {/* Admin Header */}
      <AdminHeader />

      {/* 1. KPI Grid */}
      <StatsGrid cards={statCards} />

      <div className="charts-container">
        {/* 2. System Activity Chart */}
        <ActivityBarChart 
          data={historyData} 
          title="System Activity (Global)" 
        />

        {/* 3. Bandwidth Usage Chart */}
        <TrafficLineChart 
          data={historyData} 
          title="Bandwidth Usage (Bytes)" 
        />
      </div>
    </div>
  );
};

export default AdminStatsView;
