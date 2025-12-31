import Database from "better-sqlite3";
import { resolve } from "path";
import { mkdirSync } from "fs";

/**
 * Initialize and return a SQLite database connection
 * Uses a configurable data directory via DATA_DIR environment variable
 * Defaults to ./data in the current working directory
 */
function getDbPath(): string {
	const dataDir = process.env.DATA_DIR || "./data";
	return resolve(dataDir, "screenroll.db");
}

/**
 * Initialize the database and create tables if they don't exist
 */
export function initializeDatabaseSync(): Database.Database {
	const dbPath = getDbPath();

	// Ensure data directory exists
	const dataDir = process.env.DATA_DIR || "./data";
	try {
		mkdirSync(dataDir, { recursive: true });
		console.log(`[DB] Data directory created/verified at: ${dataDir}`);
	} catch (error) {
		console.error("Failed to create data directory:", error);
	}

	const db = new Database(dbPath);
	console.log(`[DB] Connected to database at: ${dbPath}`);

	// Create auth table if it doesn't exist
	db.exec(`
		CREATE TABLE IF NOT EXISTS auth (
			id INTEGER PRIMARY KEY CHECK (id = 1),
			access_token TEXT NOT NULL,
			user_data TEXT NOT NULL,
			created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
			updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
		)
	`);
	console.log("[DB] Auth table ready");

	return db;
}

/**
 * Get the current database instance
 */
let dbInstance: Database.Database | null = null;

// Initialize database on module load
try {
	dbInstance = initializeDatabaseSync();
	console.log("[DB] Database initialized successfully");
} catch (error) {
	console.error("[DB] Failed to initialize database on module load:", error);
}

export async function getDb(): Promise<Database.Database> {
	if (!dbInstance) {
		throw new Error("Database failed to initialize");
	}
	return dbInstance;
}

/**
 * Close the database connection
 */
export function closeDb(): void {
	if (dbInstance) {
		dbInstance.close();
		dbInstance = null;
	}
}

/**
 * Get auth data from database
 */
export async function getAuth(): Promise<{
	accessToken: string;
	userData: string;
} | null> {
	const db = await getDb();
	const stmt = db.prepare("SELECT access_token, user_data FROM auth WHERE id = 1");
	const row = stmt.get() as
		| { access_token: string; user_data: string }
		| undefined;

	if (!row) {
		return null;
	}

	return {
		accessToken: row.access_token,
		userData: row.user_data,
	};
}

/**
 * Save auth data to database
 */
export async function saveAuth(
	accessToken: string,
	userData: string
): Promise<void> {
	const db = await getDb();

	// Check if auth record exists
	const existing = db.prepare("SELECT id FROM auth WHERE id = 1").get();

	if (existing) {
		// Update existing record
		const stmt = db.prepare(
			`UPDATE auth SET access_token = ?, user_data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = 1`
		);
		stmt.run(accessToken, userData);
	} else {
		// Insert new record
		const stmt = db.prepare(
			`INSERT INTO auth (id, access_token, user_data) VALUES (1, ?, ?)`
		);
		stmt.run(accessToken, userData);
	}
}

/**
 * Delete auth data from database
 */
export async function deleteAuth(): Promise<void> {
	const db = await getDb();
	const stmt = db.prepare("DELETE FROM auth WHERE id = 1");
	stmt.run();
}
