# Stage 1: Build frontend
FROM node:22-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 2: Production backend + static frontend
FROM node:22-alpine AS runner
WORKDIR /app

# Build tools needed for better-sqlite3 native module if prebuilt binary is unavailable
RUN apk add --no-cache python3 make g++

WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --omit=dev
COPY backend/ ./

COPY --from=frontend-builder /app/frontend/dist /app/frontend/dist

ENV NODE_ENV=production
ENV PORT=3001
ENV DB_PATH=/app/data/toc_smartlab.db

RUN mkdir -p /app/data

EXPOSE 3001

CMD ["node", "server.js"]
