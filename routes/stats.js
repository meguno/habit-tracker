const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const Streak = require('../models/Streak');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/overview', auth, async (req, res) => {
  try {
    const streaks = await Streak.find({ userId: req.user.id }).populate('activityId');
    const totalLogs = await ActivityLog.countDocuments({ userId: req.user.id });
    res.json({ streaks, totalLogs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/activity/:activityId', auth, async (req, res) => {
  try {
    const logs = await ActivityLog.find({ 
      activityId: req.params.activityId,
      userId: req.user.id 
    }).sort({ date: -1 }).limit(30);
    
    const streak = await Streak.findOne({ activityId: req.params.activityId });
    res.json({ logs, streak });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/progress/:period', auth, async (req, res) => {
  try {
    const { period } = req.params;
    let startDate = new Date();
    
    if (period === 'week') startDate.setDate(startDate.getDate() - 7);
    if (period === 'month') startDate.setMonth(startDate.getMonth() - 1);
    
    const logs = await ActivityLog.find({
      userId: req.user.id,
      date: { $gte: startDate }
    }).populate('activityId');
    
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;