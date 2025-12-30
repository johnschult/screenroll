# ScreenRoll - Quick Start Guide

Welcome! ScreenRoll is a beautiful, open-source Plex poster showcase application.

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- A Plex account (free or premium)

### Installation

1. Navigate to the project:

```bash
cd screenroll
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables in `.env.local`:

```plaintext
VITE_PLEX_CLIENT_ID=screenroll
```

4. Start the development server:

```bash
pnpm dev
```

The app runs at `http://localhost:3000`

## Available Scripts

```bash
pnpm dev        # Start development server
pnpm build      # Build for production
pnpm preview    # Preview production build
pnpm test       # Run tests
pnpm lint       # Lint code
pnpm format     # Format code
```

## Project Structure

```plaintext
screenroll/
├── src/
│   ├── routes/
│   │   ├── __root.tsx           # Root layout
│   │   ├── index.tsx            # Landing page
│   │   ├── dashboard.tsx        # Protected dashboard
│   │   └── auth/
│   │       ├── __layout.tsx     # Auth layout
│   │       ├── login.tsx        # OAuth login
│   │       └── callback.tsx     # OAuth callback
│   ├── components/
│   │   └── Header.tsx
│   ├── lib/
│   │   ├── auth-context.tsx
│   │   ├── plex-auth.ts
│   │   └── utils.ts
│   └── styles.css
├── package.json
└── README.md
```

## Authentication

ScreenRoll uses Plex OAuth 2.0 via PIN-based flow:

1. User clicks "Sign in with Plex"
2. PIN is generated and Plex auth opens in popup
3. App polls every second for authorization
4. Token received and user data fetched
5. User redirected to dashboard

## Using the Auth Hook

```javascript
import { useAuth } from '@/lib/auth-context';

function MyComponent() {
	const { user, isAuthenticated, logout, accessToken } = useAuth();

	if (isAuthenticated && user) {
		return <div>Welcome, {user.username}!</div>;
	}

	return <div>Please log in</div>;
}
```

## Plex API Usage

With the access token, call Plex API:

```javascript
const { accessToken } = useAuth();

const response = await fetch('https://plex.tv/api/v2/user', {
	headers: {
		'X-Plex-Token': accessToken,
		Accept: 'application/json',
	},
});
```

## Next Steps

- Fetch Now Playing content from `/api/v2/hubs/home`
- Build poster display component
- Create poster designer UI
- Add customization options

## Resources

- Plex API: `https://www.plexopedia.com/plex-media-server/api/`
- TanStack Router: `https://tanstack.com/router`
- React Docs: `https://react.dev`
- Tailwind CSS: `https://tailwindcss.com`

## License

MIT
