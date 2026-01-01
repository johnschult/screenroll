import { orm } from "@/lib/db/client";
import { players as playersTable } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export interface Player {
	machineIdentifier: string;
	address?: string;
	device?: string;
	model?: string;
	platform?: string;
	platformVersion?: string;
	product?: string;
	profile?: string;
	remotePublicAddress?: string;
	title?: string;
	vendor?: string;
	version?: string;
	local?: boolean;
	relayed?: boolean;
	secure?: boolean;
	state?: "playing" | "paused";
	userID?: number;
}

export async function upsertPlayer(player: Player): Promise<void> {
	const existing = await orm
		.select({ id: playersTable.id })
		.from(playersTable)
		.where(eq(playersTable.machineIdentifier, player.machineIdentifier))
		.get();

	if (existing) {
		await orm
			.update(playersTable)
			.set({
				address: player.address,
				device: player.device,
				model: player.model,
				platform: player.platform,
				platformVersion: player.platformVersion,
				product: player.product,
				profile: player.profile,
				remotePublicAddress: player.remotePublicAddress,
				title: player.title,
				vendor: player.vendor,
				version: player.version,
				local: player.local ?? null,
				relayed: player.relayed ?? null,
				secure: player.secure ?? null,
				userID: player.userID,
				updatedAt: new Date().toISOString(),
			})
			.where(eq(playersTable.machineIdentifier, player.machineIdentifier))
			.run();
		return;
	}

	await orm
		.insert(playersTable)
		.values({
			machineIdentifier: player.machineIdentifier,
			address: player.address,
			device: player.device,
			model: player.model,
			platform: player.platform,
			platformVersion: player.platformVersion,
			product: player.product,
			profile: player.profile,
			remotePublicAddress: player.remotePublicAddress,
			title: player.title,
			vendor: player.vendor,
			version: player.version,
			local: player.local ?? null,
			relayed: player.relayed ?? null,
			secure: player.secure ?? null,
			userID: player.userID,
		})
		.run();
}

export async function playerExists(
	machineIdentifier: string,
): Promise<boolean> {
	const row = await orm
		.select({ id: playersTable.id })
		.from(playersTable)
		.where(eq(playersTable.machineIdentifier, machineIdentifier))
		.get();

	return !!row;
}
