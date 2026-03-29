// routes/creators.js
require('../models/index');
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const creators = await mongoose.model('Creator').find({ isVerified: true })
      .populate('user', 'name email').sort({ totalViews: -1 }).limit(20);
    res.json({ success: true, data: creators });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.get('/dashboard', protect, authorize('creator', 'admin'), async (req, res) => {
  try {
    const creator = await mongoose.model('Creator').findOne({ user: req.user._id });
    if (!creator) return res.status(404).json({ success: false, message: 'Creator profile not found' });

    const shows = await mongoose.model('Show').find({ creator: creator._id })
      .select('title views likes releaseDate');

    res.json({
      success: true,
      data: {
        creator,
        shows,
        stats: {
          totalViews:    shows.reduce((s, x) => s + x.views, 0),
          totalLikes:    shows.reduce((s, x) => s + x.likes.length, 0),
          totalShows:    shows.length,
          totalEarnings: creator.totalEarnings,
          watchTime:     creator.watchTime,
          followers:     creator.followers.length,
        },
        monthlyRevenue: creator.analytics
      }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/register', protect, async (req, res) => {
  try {
    const { studioName, bio } = req.body;
    if (await mongoose.model('Creator').findOne({ user: req.user._id }))
      return res.status(400).json({ success: false, message: 'Already a creator' });
    const creator = await mongoose.model('Creator').create({ user: req.user._id, studioName, bio });
    await mongoose.model('User').findByIdAndUpdate(req.user._id, { role: 'creator' });
    res.status(201).json({ success: true, message: 'Creator account created! 🎬', data: creator });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
