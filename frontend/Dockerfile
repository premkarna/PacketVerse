# =============================================================================
# PacketVerse — Frontend Dockerfile
# Multi-stage production build for React + Vite frontend
# =============================================================================

# ─── Stage 1: Build ─────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /build

# Copy package files for dependency caching
COPY package.json package-lock.json* ./

# Install dependencies (ci for production reliability)
RUN npm ci

# Copy source code
COPY . .

# Build for production
RUN npm run build

# ─── Stage 2: Nginx Serving ────────────────────────────────────────────────
FROM nginx:1.25-alpine AS runtime

# Copy built assets from builder
COPY --from=builder /build/dist /usr/share/nginx/html

# Copy custom nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Environment variable substitution template
COPY nginx-env-subst.sh /docker-entrypoint.d/40-env-subst.sh
RUN chmod +x /docker-entrypoint.d/40-env-subst.sh

# ─── Health Check ──────────────────────────────────────────────────────────
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget -qO- http://localhost:80/ || exit 1

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
