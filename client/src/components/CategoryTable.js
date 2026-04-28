import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../styles/CategoryTable.css';

function CategoryTable({ activity, onUpdate }) {
  const [logs, setLogs] = useState([]);
  const [streak, setStreak] = useState(null);
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    fetchData();
  }, [activity._id]);

  const fetchData = async () => {
    try {
      const [logsRes, statsRes] = await Promise.all([
        axios.get(`/api/logs/activity/${activity._id}`),
        axios.get(`/api/stats/activity/${activity._id}`)
      ]);
      setLogs(logsRes.data.slice(0, 7));
      setStreak(statsRes.data.streak);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  const handleLogActivity = async () => {
    if (!newValue) return;
    try {
      await axios.post('/api/logs', {
        activityId: activity._id,
        date: new Date(),
        value: parseFloat(newValue)
      });
      setNewValue('');
      fetchData();
      onUpdate();
    } catch (err) {
      console.error('Error logging activity:', err);
    }
  };

  return (
    <Link to={`/activity/${activity._id}`} className="activity-card-link">
      <div className="activity-card">
        <div className="card-header">
          <h3>{activity.name}</h3>
          {streak && (
            <span className="streak-badge">
              🔥 {streak.currentStreak} days
            </span>
          )}
        </div>

        <div className="log-input-compact">
          <input
            type="number"
            step="0.1"
            placeholder={`${activity.goalUnit}`}
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
            onClick={(e) => e.preventDefault()}
            onFocus={(e) => e.stopPropagation()}
          />
          <button 
            onClick={(e) => {
              e.preventDefault();
              handleLogActivity();
            }}
            className="btn-small"
          >
            Log
          </button>
        </div>

        {logs.length > 0 ? (
          <table className="logs-table">
            <tbody>
              {logs.slice(0, 5).map(log => (
                <tr key={log._id}>
                  <td className="date">{new Date(log.date).toLocaleDateString()}</td>
                  <td className="value">{log.value} {activity.goalUnit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-logs-msg">No logs yet</p>
        )}

        <button 
          className="view-details"
          onClick={(e) => e.preventDefault()}
        >
          View Details →
        </button>
      </div>
    </Link>
  );
}

export default CategoryTable;