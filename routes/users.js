// routes/users.js
require('../models/index');
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

router.get('/profile', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User').findById(req.user._id)
      .populate('watchlist', 'title emoji color genre rating');
    res.json({ success: true, data: user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await mongoose.model('User').findByIdAndUpdate(
      req.user._id, { name, avatar }, { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/progress', protect, async (req, res) => {
  try {
    const { showId, progress } = req.body;
    const user = await mongoose.model('User').findById(req.user._id);
    const existing = user.watchHistory.find(h => h.show.toString() === showId);
    if (existing) { existing.progress = progress; existing.watchedAt = Date.now(); }
    else { user.watchHistory.push({ show: showId, progress }); }
    await user.save();
    res.json({ success: true, message: 'Progress saved ✅' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
