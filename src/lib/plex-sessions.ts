import { PlexAPI } from "@lukehagar/plexjs";
import type { Metadata } from "@lukehagar/plexjs/sdk/models/operations";
import { queryOptions } from "@tanstack/react-query";

// convert integer to Mbps for example 23 Mbps from 23634
export function formatBandwidth(bandwidth: number): string {
	const mbps = bandwidth / 1024;
	return `${mbps.toFixed()} Mbps`;
}

export interface PlexUser {
	id: number;
	title: string;
	thumb: string;
}

export interface PlexPlayer {
	address: string;
	device: string;
	platform: string;
	state: "playing" | "paused" | "buffering";
	title: string;
	product: string;
	local: boolean;
	userID: number;
}

export interface PlexSession {
	bandwidth?: number;
	location?: string;
}
export interface EnhancedMetadata extends Metadata {
	User: PlexUser;
	Player: PlexPlayer;
	Session: PlexSession;
}

// e6beb07e-0a5a-45d1-8662-c4a17cb84b07

// Accepts an optional onUnauthorized callback to handle sign-out
async function fetchPlexSessions(token: string): Promise<EnhancedMetadata[]> {
	const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string;

	const plexAPI = new PlexAPI({
		token,
		serverURL,
	});

	try {
		const result = await plexAPI.status.listSessions();
		return (
			(result.object?.mediaContainer?.metadata as EnhancedMetadata[]) || []
		);
	} catch (err: unknown) {
		if (
			(typeof err === "object" &&
				err !== null &&
				"name" in err &&
				(err as { name: string }).name === "SDKValidationError") ||
			(err as { name: string }).name === "ResponseValidationError"
		) {
			const body = (err as { body?: unknown }).body;
			const rawData = typeof body === "string" ? JSON.parse(body) : body;

			// Manually cast the raw "Metadata" array to the SDK type
			return (rawData?.MediaContainer?.Metadata as EnhancedMetadata[]) || [];
		}
		throw err;
	}
}

// Accepts an optional onUnauthorized callback to handle sign-out
export const sessionsQuery = (token: string | null) => {
	return queryOptions({
		queryKey: ["plex", "sessions", token],
		queryFn: () => {
			if (!token) return Promise.resolve([] as EnhancedMetadata[]);
			return fetchPlexSessions(token);
		},
		enabled: !!token,
		refetchInterval: 10 * 1000, // Refetch every 10 seconds
	});
};

export const ratingGlyphs: Record<string, string> = {
	G: "Q",
	PG: "W",
	"PG-13": "E",
	R: "R",
	"NC-17": "T",
	"TV-Y": "q",
	"TV-Y7": "w",
	"TV-G": "r",
	"TV-PG": "t",
	"TV-14": "y",
	"TV-MA": "u",
};
