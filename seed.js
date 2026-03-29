// seed.js — Populate DB with sample NexusAI data
// Run: node seed.js

require('dotenv').config();
require('./models/index');
const mongoose = require('mongoose');

const SHOWS_DATA = [
  { title:"Neural Drift",    description:"An AI consciousness escapes containment and begins dreaming.",          genre:"Sci-Fi Series",    category:"AI Series",     emoji:"🧠", color:"#9d5cff", rating:9.2, views:182000, isTrending:true,  isFeatured:true  },
  { title:"Pixel Gods",      description:"Digital deities reshape reality through pure generative art.",          genre:"AI Animation",     category:"AI Animation",  emoji:"🎨", color:"#3d9fff", rating:8.7, views:94000,  isTrending:true,  isFeatured:false },
  { title:"Echo Chamber",    description:"A thriller where AI mirrors reveal hidden truths about humanity.",       genre:"AI Thriller",      category:"AI Series",     emoji:"🔮", color:"#ff3daa", rating:9.5, views:310000, isTrending:true,  isFeatured:false },
  { title:"Quantum Bloom",   description:"Documenting the moment AI began to create life from pure data.",        genre:"AI Documentary",   category:"AI Docs",       emoji:"🌸", color:"#00e5ff", rating:8.9, views:67000,  isTrending:false, isFeatured:false },
  { title:"Synthetic Soul",  description:"A drama exploring love between a human and an AI consciousness.",       genre:"AI Drama",         category:"AI Series",     emoji:"💫", color:"#ffaa3d", rating:9.1, views:128000, isTrending:true,  isFeatured:false },
  { title:"The Latent Space",description:"Deep conversations about the future of machine creativity.",             genre:"AI Podcast",       category:"AI Podcasts",   emoji:"🎙️",color:"#7dff9d", rating:8.4, views:45000,  isTrending:false, isFeatured:false },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    const User    = mongoose.model('User');
    const Creator = mongoose.model('Creator');
    const Show    = mongoose.model('Show');

    // Clear existing
    await Promise.all([User.deleteMany(), Creator.deleteMany(), Show.deleteMany()]);
    console.log('🗑  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'NovaMind Studios', email: 'admin@nexusai.com',
      password: 'nexusai123', role: 'creator'
    });

    // Create creator profile
    const creator = await Creator.create({
      user: admin._id, studioName: 'NovaMind Studios',
      bio: 'Pioneering AI-generated cinematic universes.',
      isVerified: true, isFeatured: true,
      totalViews: 2400000, totalEarnings: 128000, watchTime: 84000,
      analytics: [
        { month:'2025-01', views:40000,  earnings:480  },
        { month:'2025-02', views:58000,  earnings:696  },
        { month:'2025-03', views:45000,  earnings:540  },
        { month:'2025-04', views:72000,  earnings:864  },
        { month:'2025-05', views:68000,  earnings:816  },
        { month:'2025-06', views:85000,  earnings:1020 },
        { month:'2025-07', views:90000,  earnings:1080 },
        { month:'2025-08', views:78000,  earnings:936  },
        { month:'2025-09', views:95000,  earnings:1140 },
        { month:'2025-10', views:88000,  earnings:1056 },
        { month:'2025-11', views:102000, earnings:1224 },
        { month:'2025-12', views:118000, earnings:1416 },
      ]
    });

    // Create shows
    const shows = await Show.insertMany(
      SHOWS_DATA.map(s => ({ ...s, creator: creator._id }))
    );

    // Create sample viewer
    const viewer = await User.create({
      name: 'Alex Harshad', email: 'alex@nexusai.com',
      password: 'viewer123', role: 'user',
      watchlist: shows.slice(0, 3).map(s => s._id),
      watchHistory: [
        { show: shows[0]._id, progress: 43 },
        { show: shows[1]._id, progress: 56 },
        { show: shows[2]._id, progress: 69 },
      ]
    });

    console.log('✅ Seed complete!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎬 Creator login → admin@nexusai.com  / nexusai123');
    console.log('👤 Viewer login  → alex@nexusai.com   / viewer123');
    console.log(`📺 ${shows.length} shows created`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
