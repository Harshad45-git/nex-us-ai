// ═══════════════════════════════════════════════════════════════
//  models/User.js
// ═══════════════════════════════════════════════════════════════
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar:   { type: String, default: '' },
  role:     { type: String, enum: ['user', 'creator', 'admin'], default: 'user' },
  watchlist:[ { type: mongoose.Schema.Types.ObjectId, ref: 'Show' } ],
  watchHistory: [{
    show:      { type: mongoose.Schema.Types.ObjectId, ref: 'Show' },
    progress:  { type: Number, default: 0 },   // percentage 0-100
    watchedAt: { type: Date, default: Date.now }
  }],
  subscription: {
    plan:      { type: String, enum: ['free', 'pro', 'creator'], default: 'free' },
    expiresAt: { type: Date }
  },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password before saving
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Method to compare password
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);


// ═══════════════════════════════════════════════════════════════
//  models/Show.js
// ═══════════════════════════════════════════════════════════════
const ShowSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  genre:       { type: String, required: true },
  category:    { type: String, enum: ['AI Shorts','AI Series','AI Animation','AI Podcasts','AI Docs','AI Music'], required: true },
  emoji:       { type: String, default: '🎬' },
  color:       { type: String, default: '#9d5cff' },
  thumbnail:   { type: String, default: '' },
  videoUrl:    { type: String, default: '' },
  rating:      { type: Number, default: 0, min: 0, max: 10 },
  totalRatings:{ type: Number, default: 0 },
  views:       { type: Number, default: 0 },
  likes:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  creator:     { type: mongoose.Schema.Types.ObjectId, ref: 'Creator', required: true },
  episodes: [{
    episodeNumber: Number,
    season:        Number,
    title:         String,
    videoUrl:      String,
    duration:      Number,  // seconds
    subtitles:     String,
  }],
  tags:        [String],
  isTrending:  { type: Boolean, default: false },
  isFeatured:  { type: Boolean, default: false },
  releaseDate: { type: Date, default: Date.now },
}, { timestamps: true });

// Virtual for like count
ShowSchema.virtual('likeCount').get(function() {
  return this.likes.length;
});

// Auto-update rating
ShowSchema.methods.updateRating = function(newRating) {
  this.rating = ((this.rating * this.totalRatings) + newRating) / (this.totalRatings + 1);
  this.totalRatings += 1;
  return this.save();
};

mongoose.model('Show', ShowSchema);


// ═══════════════════════════════════════════════════════════════
//  models/Creator.js
// ═══════════════════════════════════════════════════════════════
const CreatorSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studioName:  { type: String, required: true },
  bio:         { type: String, default: '' },
  avatar:      { type: String, default: '' },
  followers:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  totalViews:  { type: Number, default: 0 },
  totalEarnings:{ type: Number, default: 0 },
  watchTime:   { type: Number, default: 0 },  // hours
  isVerified:  { type: Boolean, default: false },
  isFeatured:  { type: Boolean, default: false },
  socialLinks: {
    twitter:   String,
    instagram: String,
    youtube:   String,
  },
  analytics: [{
    month:    String,   // "2025-01"
    views:    { type: Number, default: 0 },
    earnings: { type: Number, default: 0 },
    watchTime:{ type: Number, default: 0 },
  }],
}, { timestamps: true });

CreatorSchema.virtual('followerCount').get(function() {
  return this.followers.length;
});

mongoose.model('Creator', CreatorSchema);


// ═══════════════════════════════════════════════════════════════
//  models/Comment.js
// ═══════════════════════════════════════════════════════════════
const CommentSchema = new mongoose.Schema({
  show:    { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text:    { type: String, required: true, maxlength: 500 },
  likes:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  replies: [{
    user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text:      String,
    createdAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

mongoose.model('Comment', CommentSchema);

console.log('✅ All models loaded');
