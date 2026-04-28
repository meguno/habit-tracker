import React, { useState } from 'react';
import '../styles/Forms.css';

function ActivityForm({ categories, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    goalValue: 1,
    goalUnit: 'times',
    frequency: 'daily',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.categoryId) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit(formData);
  };

  return (
    <form className="activity-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Activity Name *</label>
        <input
          name="name"
          placeholder="e.g., Morning Run, Study Physics"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>
      
      <div className="form-group">
        <label>Category *</label>
        <select
          name="categoryId"
          value={formData.categoryId}
          onChange={handleChange}
          required
        >
          <option value="">Select a category</option>
          {categories.map(cat => (
            <option key={cat._id} value={cat._id}>{cat.name}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Goal Value</label>
          <input
            type="number"
            name="goalValue"
            placeholder="e.g., 2"
            value={formData.goalValue}
            onChange={handleChange}
            min="0.1"
            step="0.1"
          />
        </div>
        
        <div className="form-group">
          <label>Unit</label>
          <input
            name="goalUnit"
            placeholder="e.g., hours, km, pages"
            value={formData.goalUnit}
            onChange={handleChange}
          />
        </div>
      </div>

      <div className="form-group">
        <label>Frequency</label>
        <select name="frequency" value={formData.frequency} onChange={handleChange}>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
      </div>

      <div className="form-group">
        <label>Description (optional)</label>
        <textarea
          name="description"
          placeholder="Add details about this activity..."
          value={formData.description}
          onChange={handleChange}
          rows="3"
        />
      </div>

      <div className="form-buttons">
        <button type="submit" className="btn-primary">Add Activity</button>
        {onCancel && <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>}
      </div>
    </form>
  );
}

export default ActivityForm;