# ═══════════════════════════════════════════════════════════════
#  NexusAI — Dockerfile
# ═══════════════════════════════════════════════════════════════

# ── Base Image ────────────────────────────────────────────────
FROM node:20-alpine

# ── Set Working Directory ─────────────────────────────────────
WORKDIR /app

# ── Copy Package Files ────────────────────────────────────────
COPY package*.json ./

# ── Install Dependencies ──────────────────────────────────────
RUN npm install --production

# ── Copy All Project Files ────────────────────────────────────
COPY . .

# ── Expose Port ───────────────────────────────────────────────
EXPOSE 5000

# ── Start Server ──────────────────────────────────────────────
CMD ["node", "server.js"]
