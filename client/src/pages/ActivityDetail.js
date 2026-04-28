import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import '../styles/ActivityDetail.css';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activity, setActivity] = useState(null);
  const [logs, setLogs] = useState([]);
  const [streak, setStreak] = useState(null);
  const [newValue, setNewValue] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivityData();
  }, [id]);

  const fetchActivityData = async () => {
    try {
      setLoading(true);
      const [logsRes, statsRes] = await Promise.all([
        axios.get(`/api/logs/activity/${id}`),
        axios.get(`/api/stats/activity/${id}`)
      ]);
      setLogs(logsRes.data);
      setStreak(statsRes.data.streak);
      if (statsRes.data.logs && statsRes.data.logs.length > 0) {
        setActivity(statsRes.data.logs[0].activityId);
      }
    } catch (err) {
      console.error('Error fetching activity data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogActivity = async () => {
    if (!newValue) return;
    try {
      await axios.post('/api/logs', {
        activityId: id,
        date: new Date(),
        value: parseFloat(newValue),
        notes: newNotes
      });
      setNewValue('');
      setNewNotes('');
      fetchActivityData();
    } catch (err) {
      console.error('Error logging activity:', err);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (!activity) return <div className="error">Activity not found</div>;

  const chartData = {
    labels: logs.slice(0, 30).reverse().map(log => new Date(log.date).toLocaleDateString()),
    datasets: [{
      label: `${activity.name} Progress`,
      data: logs.slice(0, 30).reverse().map(log => log.value),
      borderColor: '#667eea',
      backgroundColor: 'rgba(102, 126, 234, 0.1)',
      tension: 0.4,
      fill: true
    }]
  };

  return (
    <div className="activity-detail">
      <button onClick={() => navigate('/')} className="btn-back">← Back to Dashboard</button>
      
      <div className="activity-header">
        <h1>{activity.name}</h1>
        <p className="activity-goal">Goal: {activity.goalValue} {activity.goalUnit} per {activity.frequency}</p>
      </div>
      
      {streak && (
        <div className="streak-info">
          <div className="streak-card current">
            <div className="streak-icon">🔥</div>
            <div className="streak-content">
              <h3>Current Streak</h3>
              <p className="streak-number">{streak.currentStreak}</p>
              <p className="streak-label">days</p>
            </div>
          </div>
          <div className="streak-card best">
            <div className="streak-icon">⭐</div>
            <div className="streak-content">
              <h3>Best Streak</h3>
              <p className="streak-number">{streak.longestStreak}</p>
              <p className="streak-label">days</p>
            </div>
          </div>
        </div>
      )}

      <div className="log-input-section">
        <h3>Log Activity</h3>
        <div className="log-input">
          <input
            type="number"
            step="0.1"
            placeholder={`Value (${activity.goalUnit})`}
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          <textarea
            placeholder="Add notes (optional)"
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            rows="2"
          />
          <button onClick={handleLogActivity} className="btn-primary">
            ✓ Log Activity
          </button>
        </div>
      </div>

      <div className="chart-container">
        <h2>📈 Progress Chart (Last 30 days)</h2>
        <Line data={chartData} options={{ 
          responsive: true, 
          plugins: { 
            legend: { display: true },
            tooltip: { mode: 'index', intersect: false }
          },
          scales: {
            y: { beginAtZero: true }
          }
        }} />
      </div>

      <div className="logs-list">
        <h2>📝 Recent Logs</h2>
        {logs.length === 0 ? (
          <p className="no-logs">No logs yet. Start tracking!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Value</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id}>
                  <td>{new Date(log.date).toLocaleDateString()}</td>
                  <td className="value">{log.value} {activity.goalUnit}</td>
                  <td className="notes">{log.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default ActivityDetail;