# ScreenRoll

A beautiful, open-source application for showcasing Plex "Now Playing" posters with customizable designs and layouts.

## Features

- **Plex Authentication**: Secure login via Plex account
- **Poster Display**: Showcase your library's now playing content
- **Custom Design**: Design and customize poster layouts
- **Heading Selection**: Choose custom headings and styling
- **Responsive Design**: Works on desktop and mobile

## Getting Started

### Installation

```bash
pnpm install
```

### Development

```bash
pnpm dev
```

The app will start at `http://localhost:3000`.

### Security / auth storage (recommended)

ScreenRoll stores the Plex auth token in SQLite so it can restore your session.
To avoid storing it in plaintext, set `AUTH_ENCRYPTION_KEY` (server-side env var).

Example:

```bash
export AUTH_ENCRYPTION_KEY="$(openssl rand -base64 32)"
pnpm dev
```

- If `AUTH_ENCRYPTION_KEY` is set, the token (and stored user JSON) are **encrypted at rest** in the DB.
- If it is not set, values are stored as plaintext (backwards-compatible with existing DBs).
- If you enable it later, existing plaintext rows are automatically upgraded to encrypted form on the next read.

### Building

```bash
pnpm build
```

## Tech Stack

- **React 19**: UI framework
- **TanStack Start**: Full-stack framework
- **TanStack Router**: File-based routing
- **TanStack Query**: Data fetching and caching
- **Tailwind CSS**: Styling
- **TypeScript**: Type safety
- **Vite**: Build tool

## Project Structure

```plaintext
src/
├── routes/          # File-based routes
├── components/      # Reusable UI components
├── lib/             # App domains + shared utilities
│   ├── auth/        # Auth context + server functions + types
│   ├── plex/        # Plex auth + queries
│   └── db/          # SQLite/Drizzle client + repositories + schema
├── styles.css       # Global styles
└── integrations/   # Third-party integrations
```

## Production

After `pnpm build`, the production server entrypoint is:

- `dist/server/server.js`

## Contributing

This is an open-source project. Contributions are welcome!

## License

MIT
