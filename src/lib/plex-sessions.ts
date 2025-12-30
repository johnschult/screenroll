import { PlexAPI } from "@lukehagar/plexjs";
import type { Metadata } from "@lukehagar/plexjs/sdk/models/operations";
import { queryOptions } from "@tanstack/react-query";

export interface PlexUser {
	id?: number;
	title?: string;
	thumb?: string;
}

export interface PlexPlayer {
	address?: string;
	device?: string;
	platform?: string;
	state?: "playing" | "paused" | "buffering";
	title?: string;
	product?: string;
	local?: boolean;
	userID?: number;
}

export interface EnhancedMetadata extends Metadata {
	User?: PlexUser;
	Player?: PlexPlayer;
}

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

export const sessionsQuery = (token: string | null) => {
	return queryOptions({
		queryKey: ["plex", "sessions", token],
		queryFn: () => {
			if (!token) return Promise.resolve([] as EnhancedMetadata[]);
			return fetchPlexSessions(token);
		},
		enabled: !!token,
		refetchOnReconnect: true,
		refetchOnWindowFocus: true,
		refetchInterval: 10 * 1000, // Refetch every 10 seconds
	});
};
