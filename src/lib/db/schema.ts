import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

export const auth = sqliteTable("auth", {
	id: integer("id").primaryKey().$default(() => 1),
	accessToken: text("access_token").notNull(),
	userData: text("user_data").notNull(),
	createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
	updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});
