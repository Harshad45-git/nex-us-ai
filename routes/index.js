// ═══════════════════════════════════════════════════════════════
//  routes/auth.js — Register / Login / Me
// ═══════════════════════════════════════════════════════════════
const express           = require('express');
const router            = express.Router();
const mongoose          = require('mongoose');
const { generateToken, protect } = require('../middleware/auth');

// Lazy-load models (all registered in models/index.js)
const getUser    = () => mongoose.model('User');

// ── POST /api/auth/register ───────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ success: false, message: 'Please fill all fields' });

    const User = getUser();
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: 'Account created!',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Please provide email and password' });

    const User = getUser();
    const user = await User.findOne({ email }).select('+password');
    if (!user)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await user.matchPassword(password);
    if (!isMatch)
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/auth/me — get logged-in user ─────────────────────
router.get('/me', protect, async (req, res) => {
  res.json({ success: true, user: req.user });
});

module.exports = router;


// ═══════════════════════════════════════════════════════════════
//  routes/shows.js — Browse, Search, Like, View
// ═══════════════════════════════════════════════════════════════
const showsRouter = express.Router();
const getShow    = () => mongoose.model('Show');
const getComment = () => mongoose.model('Comment');

// GET /api/shows — get all shows with filters
showsRouter.get('/', async (req, res) => {
  try {
    const { category, genre, trending, featured, search, page = 1, limit = 12 } = req.query;
    const query = {};

    if (category)  query.category  = category;
    if (genre)     query.genre     = genre;
    if (trending)  query.isTrending = true;
    if (featured)  query.isFeatured = true;
    if (search)    query.title     = { $regex: search, $options: 'i' };

    const Show = getShow();
    const total = await Show.countDocuments(query);
    const shows = await Show.find(query)
      .populate('creator', 'studioName avatar isVerified')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      count: shows.length,
      total,
      pages: Math.ceil(total / limit),
      data: shows
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/shows/trending — quick trending endpoint
showsRouter.get('/trending', async (req, res) => {
  try {
    const shows = await getShow().find({ isTrending: true })
      .populate('creator', 'studioName')
      .limit(10);
    res.json({ success: true, data: shows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/shows/:id — single show
showsRouter.get('/:id', async (req, res) => {
  try {
    const show = await getShow()
      .findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('creator', 'studioName avatar followers isVerified');

    if (!show) return res.status(404).json({ success: false, message: 'Show not found' });

    // Get comments
    const comments = await getComment()
      .find({ show: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ success: true, data: show, comments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/shows/:id/like — toggle like
showsRouter.post('/:id/like', protect, async (req, res) => {
  try {
    const show = await getShow().findById(req.params.id);
    if (!show) return res.status(404).json({ success: false, message: 'Show not found' });

    const idx = show.likes.indexOf(req.user._id);
    if (idx === -1) {
      show.likes.push(req.user._id);
    } else {
      show.likes.splice(idx, 1);
    }
    await show.save();

    res.json({
      success: true,
      liked: idx === -1,
      likeCount: show.likes.length
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/shows/:id/comment — add comment
showsRouter.post('/:id/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });

    const comment = await getComment().create({
      show: req.params.id,
      user: req.user._id,
      text
    });

    await comment.populate('user', 'name avatar');

    res.status(201).json({ success: true, data: comment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { showsRouter };


// ═══════════════════════════════════════════════════════════════
//  routes/users.js — Profile, Watch History, Progress
// ═══════════════════════════════════════════════════════════════
const usersRouter = express.Router();

// GET /api/users/profile
usersRouter.get('/profile', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User')
      .findById(req.user._id)
      .populate('watchlist', 'title emoji color genre rating');

    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/profile — update name/avatar
usersRouter.put('/profile', protect, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await mongoose.model('User').findByIdAndUpdate(
      req.user._id,
      { name, avatar },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/users/progress — save watch progress
usersRouter.post('/progress', protect, async (req, res) => {
  try {
    const { showId, progress } = req.body;
    const User = mongoose.model('User');
    const user = await User.findById(req.user._id);

    const existing = user.watchHistory.find(h => h.show.toString() === showId);
    if (existing) {
      existing.progress  = progress;
      existing.watchedAt = Date.now();
    } else {
      user.watchHistory.push({ show: showId, progress });
    }
    await user.save();

    res.json({ success: true, message: 'Progress saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { usersRouter };


// ═══════════════════════════════════════════════════════════════
//  routes/creators.js — Creator Dashboard & Analytics
// ═══════════════════════════════════════════════════════════════
const creatorsRouter = express.Router();
const { authorize }  = require('../middleware/auth');

// GET /api/creators — list all creators
creatorsRouter.get('/', async (req, res) => {
  try {
    const creators = await mongoose.model('Creator')
      .find({ isVerified: true })
      .populate('user', 'name email')
      .sort({ totalViews: -1 })
      .limit(20);
    res.json({ success: true, data: creators });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/creators/dashboard — creator's own analytics
creatorsRouter.get('/dashboard', protect, authorize('creator', 'admin'), async (req, res) => {
  try {
    const creator = await mongoose.model('Creator')
      .findOne({ user: req.user._id });

    if (!creator)
      return res.status(404).json({ success: false, message: 'Creator profile not found' });

    // Get all their shows
    const shows = await mongoose.model('Show')
      .find({ creator: creator._id })
      .select('title views likes releaseDate');

    const totalViews    = shows.reduce((sum, s) => sum + s.views, 0);
    const totalLikes    = shows.reduce((sum, s) => sum + s.likes.length, 0);

    res.json({
      success: true,
      data: {
        creator,
        shows,
        stats: {
          totalViews,
          totalLikes,
          totalShows:    shows.length,
          totalEarnings: creator.totalEarnings,
          watchTime:     creator.watchTime,
          followers:     creator.followers.length,
        },
        monthlyRevenue: creator.analytics
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/creators/register — become a creator
creatorsRouter.post('/register', protect, async (req, res) => {
  try {
    const { studioName, bio } = req.body;

    const existing = await mongoose.model('Creator').findOne({ user: req.user._id });
    if (existing)
      return res.status(400).json({ success: false, message: 'Already a creator' });

    const creator = await mongoose.model('Creator').create({
      user: req.user._id,
      studioName,
      bio
    });

    // Update user role
    await mongoose.model('User').findByIdAndUpdate(req.user._id, { role: 'creator' });

    res.status(201).json({ success: true, data: creator });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { creatorsRouter };


// ═══════════════════════════════════════════════════════════════
//  routes/watchlist.js — Add / Remove / Get Watchlist
// ═══════════════════════════════════════════════════════════════
const watchlistRouter = express.Router();

// GET /api/watchlist
watchlistRouter.get('/', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User')
      .findById(req.user._id)
      .populate('watchlist', 'title emoji color genre rating isTrending');
    res.json({ success: true, data: user.watchlist });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/watchlist/:showId — toggle watchlist
watchlistRouter.post('/:showId', protect, async (req, res) => {
  try {
    const user = await mongoose.model('User').findById(req.user._id);
    const idx  = user.watchlist.indexOf(req.params.showId);

    if (idx === -1) {
      user.watchlist.push(req.params.showId);
    } else {
      user.watchlist.splice(idx, 1);
    }
    await user.save();

    res.json({
      success: true,
      added: idx === -1,
      message: idx === -1 ? 'Added to watchlist' : 'Removed from watchlist'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = { watchlistRouter };
