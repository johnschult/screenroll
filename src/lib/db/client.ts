import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";

// NOTE: this module should be imported server-side only.
const sqlite = new Database(
	process.env.DATA_DIR
		? `${process.env.DATA_DIR}/screenroll.db`
		: "./data/screenroll.db",
);

export const orm = drizzle(sqlite);


