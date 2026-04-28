import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../styles/Statistics.css';

function StatisticsOverview({ activities }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [activities]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/stats/overview');
      setStats(response.data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) return null;

  const topStreaks = stats.streaks
    .sort((a, b) => b.currentStreak - a.currentStreak)
    .slice(0, 5);

  return (
    <div className="statistics-overview">
      <div className="stat-card total-activities">
        <div className="stat-icon">📊</div>
        <div className="stat-content">
          <h3>Total Activities</h3>
          <p className="stat-number">{activities.length}</p>
        </div>
      </div>
      
      <div className="stat-card total-logs">
        <div className="stat-icon">📝</div>
        <div className="stat-content">
          <h3>Total Logs</h3>
          <p className="stat-number">{stats.totalLogs}</p>
        </div>
      </div>

      <div className="stat-card top-streaks-card">
        <div className="stat-icon">🔥</div>
        <div className="stat-content">
          <h3>Top Streaks</h3>
          {topStreaks.length > 0 ? (
            <ul className="top-streaks">
              {topStreaks.map((streak, idx) => (
                <li key={streak._id}>
                  <span className="rank">#{idx + 1}</span>
                  <span className="activity-name">{streak.activityId?.name}</span>
                  <span className="streak-count">{streak.currentStreak}d</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="no-streaks">Start tracking to build streaks!</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StatisticsOverview;