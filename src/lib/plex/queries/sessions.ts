import type { Player } from "@/lib/db";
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

// {"json":{"address":"192.168.68.92","device":"Apple TV","machineIdentifier":"F9206776-D8D2-4EA7-8C52-83CBF0A741D1","model":"11,1","platform":"tvOS","platformVersion":"26.3","playbackId":"90074A79-BDB6-4438-B589-0B1762B8EF0C","playbackSessionId":"EE984B63-1B8F-4CF9-869A-7DF2AE5E5E63","product":"Plex for Apple TV","profile":"tvOS","remotePublicAddress":"24.98.132.96","state":"playing","title":"Apple TV","vendor":"Apple","version":"8.45","local":true,"relayed":false,"secure":true,"userID":1}}

export interface PlexSession {
	bandwidth?: number;
	location?: string;
}
export interface EnhancedMetadata extends Metadata {
	live?: string;
	User: PlexUser;
	Player: Player;
	Session: PlexSession;
}

// Accepts an optional onUnauthorized callback to handle sign-out
async function fetchPlexSessions(token: string): Promise<EnhancedMetadata[]> {
	const serverURL = import.meta.env?.VITE_PLEX_SERVER_URL as string;

	const plexAPI = new PlexAPI({
		token,
		serverURL,
	});

	try {
		const result = await plexAPI.status.listSessions();
		const sessions = result.object?.mediaContainer
			?.metadata as EnhancedMetadata[];
		sessions.forEach(async (session) => {
			console.log("upserting player", session.Player);
			// await upsertPlayer(session.Player);
		});
		return sessions || [];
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
