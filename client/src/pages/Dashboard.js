import React, { useState, useEffect } from 'react';
import axios from 'axios';
import CategoryTable from '../components/CategoryTable';
import ActivityForm from '../components/ActivityForm';
import StatisticsOverview from '../components/StatisticsOverview';
import CategoryModal from '../components/CategoryModal';
import '../styles/Dashboard.css';

function Dashboard() {
  const [categories, setCategories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [catRes, actRes] = await Promise.all([
        axios.get('/api/categories'),
        axios.get('/api/activities')
      ]);
      setCategories(catRes.data);
      setActivities(actRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = async (data) => {
    try {
      await axios.post('/api/categories', data);
      fetchData();
      setShowCategoryModal(false);
    } catch (err) {
      console.error('Error adding category:', err);
    }
  };

  const handleAddActivity = async (data) => {
    try {
      await axios.post('/api/activities', data);
      fetchData();
      setShowActivityForm(false);
    } catch (err) {
      console.error('Error adding activity:', err);
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>📊 My Habits & Activities</h1>
        <p>Track your progress and build lasting habits</p>
      </div>
      
      <StatisticsOverview activities={activities} />

      <div className="categories-section">
        <div className="section-header">
          <h2>📂 Categories</h2>
          <button 
            className="btn-primary-small"
            onClick={() => setShowCategoryModal(true)}
          >
            + Add Category
          </button>
        </div>

        {showCategoryModal && (
          <CategoryModal 
            onClose={() => setShowCategoryModal(false)}
            onSubmit={handleAddCategory}
          />
        )}

        <div className="categories-grid">
          {categories.map(cat => (
            <div key={cat._id} className="category-card" style={{ borderColor: cat.color }}>
              <span className="category-icon">{cat.icon}</span>
              <h3>{cat.name}</h3>
              <p className="activity-count">
                {activities.filter(a => a.categoryId._id === cat._id).length} activities
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="activities-section">
        <div className="section-header">
          <h2>🎯 All Activities</h2>
          <button 
            className="btn-primary-small"
            onClick={() => setShowActivityForm(!showActivityForm)}
          >
            {showActivityForm ? '✕ Cancel' : '+ Add Activity'}
          </button>
        </div>

        {showActivityForm && (
          <ActivityForm 
            categories={categories} 
            onSubmit={handleAddActivity}
            onCancel={() => setShowActivityForm(false)}
          />
        )}

        {activities.length === 0 ? (
          <div className="empty-state">
            <p>No activities yet. Create one to get started!</p>
          </div>
        ) : (
          <div className="activities-grid">
            {activities.map(activity => (
              <CategoryTable 
                key={activity._id} 
                activity={activity}
                onUpdate={fetchData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;