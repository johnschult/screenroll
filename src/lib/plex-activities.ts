import { PlexAPI } from "@lukehagar/plexjs";
import type { Metadata } from "@lukehagar/plexjs/sdk/models/operations";

// 1. Define the missing User structure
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

// Extend SDK Metadata with both missing objects
export interface EnhancedMetadata extends Metadata {
	User?: PlexUser;
	Player?: PlexPlayer;
}

export const sessionsQuery = (token: string | null) => ({
	queryKey: ["sessions", token],
	// Explicitly type the queryFn return as an array of Metadata
	queryFn: async (): Promise<EnhancedMetadata[]> => {
		if (!token) throw new Error("No Plex token");

		const plexAPI = new PlexAPI({
			token,
			serverURL: "http://192.168.68.72:32400",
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
	},
	enabled: !!token,
	refetchInterval: 10 * 1000,
});
