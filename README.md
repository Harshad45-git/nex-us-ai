# ◈ NexusAI Backend
> Complete REST API for the NexusAI Streaming Platform
> Stack: Node.js · Express · MongoDB · JWT Auth

---

## 📁 Project Structure

```
nexusai-backend/
├── server.js              ← Entry point
├── package.json
├── .env.example           ← Copy to .env and fill values
├── seed.js                ← Populate DB with sample data
│
├── models/
│   └── index.js           ← User, Show, Creator, Comment schemas
│
├── middleware/
│   └── auth.js            ← JWT protect + role authorize
│
├── routes/
│   ├── auth.js            ← Register, Login, Me
│   ├── shows.js           ← Browse, Search, Like, Comment
│   ├── users.js           ← Profile, Watch History, Progress
│   ├── creators.js        ← Dashboard, Analytics, Register
│   └── watchlist.js       ← Add/Remove/Get Watchlist
│
└── public/
    └── index.html         ← Put your nexusai.html here
```

---

## ⚡ Setup in 5 Steps

### Step 1 — Install Node.js
Download from https://nodejs.org (LTS version)

### Step 2 — Clone & Install Dependencies
```bash
# Create project folder
mkdir nexusai-backend && cd nexusai-backend

# Copy all files here, then:
npm install
```

### Step 3 — Setup MongoDB (Free)
1. Go to https://mongodb.com/atlas
2. Create free account → Create free cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string

### Step 4 — Configure Environment
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your values:
# MONGO_URI = your MongoDB connection string
# JWT_SECRET = any random long string
```

### Step 5 — Run!
```bash
# Seed the database with sample data
node seed.js

# Start development server
npm run dev

# Visit: http://localhost:5000
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint             | Auth | Description        |
|--------|----------------------|------|--------------------|
| POST   | /api/auth/register   | ❌   | Create account     |
| POST   | /api/auth/login      | ❌   | Login → get token  |
| GET    | /api/auth/me         | ✅   | Get current user   |

### Shows
| Method | Endpoint                  | Auth | Description           |
|--------|---------------------------|------|-----------------------|
| GET    | /api/shows                | ❌   | Browse all shows      |
| GET    | /api/shows?trending=true  | ❌   | Trending shows        |
| GET    | /api/shows?category=X     | ❌   | Filter by category    |
| GET    | /api/shows?search=neural  | ❌   | Search shows          |
| GET    | /api/shows/:id            | ❌   | Show + comments       |
| POST   | /api/shows/:id/like       | ✅   | Toggle like           |
| POST   | /api/shows/:id/comment    | ✅   | Add comment           |

### Users
| Method | Endpoint             | Auth | Description          |
|--------|----------------------|------|----------------------|
| GET    | /api/users/profile   | ✅   | Get profile          |
| PUT    | /api/users/profile   | ✅   | Update profile       |
| POST   | /api/users/progress  | ✅   | Save watch progress  |

### Creators
| Method | Endpoint                   | Auth    | Description         |
|--------|----------------------------|---------|---------------------|
| GET    | /api/creators              | ❌      | List creators       |
| GET    | /api/creators/dashboard    | ✅🎬    | Analytics dashboard |
| POST   | /api/creators/register     | ✅      | Become a creator    |

### Watchlist
| Method | Endpoint                   | Auth | Description         |
|--------|----------------------------|------|---------------------|
| GET    | /api/watchlist             | ✅   | Get watchlist       |
| POST   | /api/watchlist/:showId     | ✅   | Toggle show         |

---

## 🔐 How to Use JWT Auth

After login, you get a `token`. Send it in every protected request:

```javascript
// In your frontend JS (nexusai.html):

// 1. Login
const res = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'alex@nexusai.com', password: 'viewer123' })
});
const { token, user } = await res.json();
localStorage.setItem('nexusai_token', token);

// 2. Use token in protected requests
const token = localStorage.getItem('nexusai_token');

const profile = await fetch('/api/users/profile', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// 3. Like a show
await fetch('/api/shows/SHOW_ID/like', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});

// 4. Toggle watchlist
await fetch('/api/watchlist/SHOW_ID', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});
```

---

## 🧪 Test with curl

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Harshad","email":"harshad@test.com","password":"test1234"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"harshad@test.com","password":"test1234"}'

# Get trending shows
curl http://localhost:5000/api/shows?trending=true

# Health check
curl http://localhost:5000/api/health
```

---

## 🚀 Deploy Free (Render.com)

1. Push code to GitHub
2. Go to https://render.com → New Web Service
3. Connect your GitHub repo
4. Set environment variables (same as .env)
5. Deploy! You get a free URL like `nexusai-api.onrender.com`

---

## 🔗 Connect Frontend to Backend

In your `nexusai.html`, add this at the top of your `<script>`:

```javascript
const API = ''; // empty = same server, or 'https://nexusai-api.onrender.com'

// Helper function
async function api(endpoint, options = {}) {
  const token = localStorage.getItem('nexusai_token');
  const res = await fetch(API + endpoint, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    ...options
  });
  return res.json();
}

// Usage examples:
// const shows    = await api('/api/shows?trending=true');
// const me       = await api('/api/auth/me');
// const liked    = await api('/api/shows/ID/like', { method: 'POST' });
// const watchlist= await api('/api/watchlist/ID',  { method: 'POST' });
```

---

## 📦 Sample Credentials (after seeding)

| Role    | Email               | Password    |
|---------|---------------------|-------------|
| Creator | admin@nexusai.com   | nexusai123  |
| Viewer  | alex@nexusai.com    | viewer123   |

---

*Built for Harshad Baria — CE Student, GEC Gandhinagar 🚀*
