FROM node:24-alpine AS builder

ARG VITE_PLEX_SERVER_URL

# Set working directory
WORKDIR /app

# Install pnpm and build dependencies first for better caching
RUN apk add --no-cache make g++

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

# Copy only what we need to run
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.output ./.output

# Expose port (adjust if your app uses a different port)
EXPOSE 3000

# Start the app
CMD ["node", ".output/server/index.mjs"]
