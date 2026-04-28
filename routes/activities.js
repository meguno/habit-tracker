const express = require('express');
const Activity = require('../models/Activity');
const Streak = require('../models/Streak');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const activities = await Activity.find({ userId: req.user.id }).populate('categoryId');
    res.json(activities);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  try {
    const activity = new Activity({ ...req.body, userId: req.user.id });
    await activity.save();
    new Streak({ userId: req.user.id, activityId: activity._id }).save();
    res.status(201).json(activity);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  try {
    const activity = await Activity.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(activity);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await Activity.findByIdAndDelete(req.params.id);
    await Streak.deleteOne({ activityId: req.params.id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;