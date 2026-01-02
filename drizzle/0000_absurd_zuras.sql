CREATE TABLE IF NOT EXISTS `auth` (
	`id` integer PRIMARY KEY NOT NULL,
	`access_token` text NOT NULL,
	`user_data` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS `players` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_identifier` text NOT NULL,
	`address` text,
	`device` text,
	`model` text,
	`platform` text,
	`platform_version` text,
	`product` text,
	`profile` text,
	`remote_public_address` text,
	`title` text,
	`vendor` text,
	`version` text,
	`local` integer,
	`relayed` integer,
	`secure` integer,
	`user_id` integer,
	`created_at` text DEFAULT CURRENT_TIMESTAMP,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_player_identifier_unique` ON `players` (`player_identifier`);