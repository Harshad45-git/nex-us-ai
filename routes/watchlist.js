// routes/watchlist.js
require('../models/index');
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User').findById(req.user._id)
      .populate('watchlist', 'title emoji color genre rating isTrending');
    res.json({ success: true, data: user.watchlist });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

router.post('/:showId', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User').findById(req.user._id);
    const idx  = user.watchlist.indexOf(req.params.showId);
    idx === -1 ? user.watchlist.push(req.params.showId) : user.watchlist.splice(idx, 1);
    await user.save();
    res.json({ success: true, added: idx === -1,
      message: idx === -1 ? '✅ Added to watchlist' : '🗑 Removed from watchlist' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
