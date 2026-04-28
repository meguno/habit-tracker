const express = require('express');
const ActivityLog = require('../models/ActivityLog');
const Streak = require('../models/Streak');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const log = new ActivityLog({ ...req.body, userId: req.user.id });
    await log.save();
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const streak = await Streak.findOne({ activityId: req.body.activityId });
    
    if (streak) {
      if (!streak.lastActivityDate || new Date(streak.lastActivityDate).toDateString() !== today.toDateString()) {
        const yesterday = new Date(today.getTime() - 86400000);
        const hadYesterdayLog = await ActivityLog.findOne({
          activityId: req.body.activityId,
          date: { $gte: yesterday, $lt: today }
        });
        
        if (hadYesterdayLog) {
          streak.currentStreak += 1;
        } else {
          streak.currentStreak = 1;
        }
      }
      streak.longestStreak = Math.max(streak.currentStreak, streak.longestStreak);
      streak.lastActivityDate = new Date();
      await streak.save();
    }
    
    res.status(201).json(log);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/activity/:activityId', auth, async (req, res) => {
  try {
    const logs = await ActivityLog.find({ activityId: req.params.activityId, userId: req.user.id }).sort({ date: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;