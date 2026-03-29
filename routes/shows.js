// routes/shows.js
require('../models/index');
const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');

const Show    = () => mongoose.model('Show');
const Comment = () => mongoose.model('Comment');

// GET /api/shows
router.get('/', async (req, res) => {
  try {
    const { category, trending, featured, search, page = 1, limit = 12 } = req.query;
    const q = {};
    if (category) q.category   = category;
    if (trending) q.isTrending = true;
    if (featured) q.isFeatured = true;
    if (search)   q.title      = { $regex: search, $options: 'i' };

    const total = await Show().countDocuments(q);
    const shows = await Show().find(q)
      .populate('creator', 'studioName avatar isVerified')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, count: shows.length, total,
      pages: Math.ceil(total / limit), data: shows });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/shows/trending
router.get('/trending', async (req, res) => {
  try {
    const shows = await Show().find({ isTrending: true })
      .populate('creator', 'studioName').limit(10);
    res.json({ success: true, data: shows });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// GET /api/shows/:id
router.get('/:id', async (req, res) => {
  try {
    const show = await Show()
      .findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('creator', 'studioName avatar followers isVerified');
    if (!show) return res.status(404).json({ success: false, message: 'Show not found' });

    const comments = await Comment().find({ show: req.params.id })
      .populate('user', 'name avatar').sort({ createdAt: -1 }).limit(20);

    res.json({ success: true, data: show, comments });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/shows/:id/like
router.post('/:id/like', protect, async (req, res) => {
  try {
    const show = await Show().findById(req.params.id);
    if (!show) return res.status(404).json({ success: false, message: 'Show not found' });
    const idx = show.likes.indexOf(req.user._id);
    idx === -1 ? show.likes.push(req.user._id) : show.likes.splice(idx, 1);
    await show.save();
    res.json({ success: true, liked: idx === -1, likeCount: show.likes.length });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

// POST /api/shows/:id/comment
router.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });
    const comment = await Comment().create({ show: req.params.id, user: req.user._id, text });
    await comment.populate('user', 'name avatar');
    res.status(201).json({ success: true, data: comment });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
});

module.exports = router;
