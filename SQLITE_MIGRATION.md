# SQLite Migration Summary

This document outlines the changes made to migrate from localStorage to SQLite for persistent storage.

## Changes Made

### 1. Dependencies

- Added `better-sqlite3` v11.0.0 to package.json dependencies

### 2. Database Module

- Created `src/lib/db.ts` - New SQLite database service module with:
  - `getDb()` - Initialize and get database instance
  - `getAuth()` - Retrieve auth credentials from database
  - `saveAuth()` - Save auth credentials to database
  - `deleteAuth()` - Remove auth credentials from database
  - Configurable data directory via `DATA_DIR` environment variable (defaults to `./data`)

### 3. Server API Routes

- Created `src/routes/api/auth.ts` - API endpoint for auth operations:
  - `GET /api/auth` - Retrieve stored auth data
  - `POST /api/auth` - Save auth credentials
  - `DELETE /api/auth` - Delete auth credentials

### 4. Auth Context Updates

- Updated `src/lib/auth-context.tsx` to:
  - Load auth from server on mount instead of localStorage
  - Save auth via API calls instead of localStorage
  - Delete auth via API on logout

### 5. Docker Configuration

- Updated `Dockerfile`:
  - Added python3 and build tools to both builder and runtime stages (required for better-sqlite3)
  - Created `/app/data` directory in runtime image
  - Set `DATA_DIR=/app/data` environment variable
  
- Updated `docker-compose.yml`:
  - Added `screenroll_data` volume mount at `/app/data`
  - Added `DATA_DIR=/app/data` environment variable
  - Created `volumes` section for persistent storage

## Configuration

### Data Directory

The SQLite database will be stored in the directory specified by the `DATA_DIR` environment variable:

- **Development**: `./data/screenroll.db` (relative to working directory)
- **Docker**: `/app/data/screenroll.db` (mounted volume)

To use a custom path, set the `DATA_DIR` environment variable before running:

```bash
# Development
export DATA_DIR=/custom/path
pnpm dev

# Docker
docker-compose.yml: Add to environment or pass via -e flag
```

## Benefits

1. **Persistent Storage in Containers**: SQLite persists data across container restarts
2. **No localStorage Limitations**: Works in containerized environments where localStorage may not be available
3. **Easy Backups**: SQLite database file can be easily backed up and restored
4. **Configurable Path**: Data directory location can be customized per deployment
5. **SSR Compatible**: Works seamlessly with TanStack Start's server-side rendering

## Migration Notes

- Existing localStorage data will be lost on the first run
- Users will need to re-authenticate after deployment
- The database schema is created automatically on first connection
- Better-sqlite3 requires build tools during container build (included in updated Dockerfile)

