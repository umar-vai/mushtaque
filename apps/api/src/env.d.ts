// Secrets set with `wrangler secret put` (locally in .dev.vars). Not in wrangler.jsonc, so declared here.
interface Env {
  BETTER_AUTH_SECRET: string;
  GOOGLE_CLIENT_ID: string;
  GOOGLE_CLIENT_SECRET: string;
  /** Comma-separated emails that are always admins (bootstrap; manage the rest in the admin panel). */
  ADMIN_EMAILS?: string;
}
