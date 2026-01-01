FROM node:24-alpine AS builder

ARG VITE_PLEX_SERVER_URL

# Set working directory
WORKDIR /app

# Install pnpm and build dependencies first for better caching
RUN apk add --no-cache make g++ python3

# Copy only package manager files first for better caching
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

# Copy the rest of the source code
COPY . .

# Build the project
RUN pnpm build

# Production image
FROM node:24-alpine AS runner
WORKDIR /app

# Install runtime dependencies for better-sqlite3
RUN apk add --no-cache python3 make g++

# Copy only what we need to run
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Create data directory for SQLite
RUN mkdir -p /app/data

# Expose port (adjust if your app uses a different port)
EXPOSE 3000

# Set DATA_DIR environment variable to use /app/data
ENV DATA_DIR=/app/data

# Start the app
CMD ["node", "dist/server/server.js"]

