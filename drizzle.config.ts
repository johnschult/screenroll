import type { Config } from 'drizzle-kit'

export default {
  dialect: 'sqlite',
  schema: './src/lib/db/schema.ts',
  dbCredentials: {
    url: './data/screenroll.db',
  },
  	out: './drizzle',
  verbose: true,
  strict: true,
} satisfies Config
