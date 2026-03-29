
  // ═══════════════════════════════════════════════════════════════
//  NexusAI Backend — server.js
//  Stack: Node.js + Express + MongoDB (Mongoose) + JWT Auth
// ═══════════════════════════════════════════════════════════════
const dns = require('dns')
dns.setDefaultResultOrder('ipv4first')
const express      = require('express');
const mongoose     = require('mongoose');
const cors         = require('cors');
const dotenv       = require('dotenv');
const path         = require('path');

dotenv.config();

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the NexusAI frontend
app.use(express.static(path.join(__dirname, 'public')));

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/shows',    require('./routes/shows'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/creators', require('./routes/creators'));
app.use('/api/watchlist',require('./routes/watchlist'));

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'NexusAI API is running 🚀', time: new Date() });
});

// ── Catch-all: serve frontend for any unknown route ───────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── Connect DB & Start ────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI, {
    dbName: 'nexusai'
  })
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 NexusAI server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('❌ DB Error:', err.message);
    process.exit(1);
  });