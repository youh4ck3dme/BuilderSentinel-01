import { z } from 'zod';

export const configSchema = z.object({
  VERCEL_API_TOKEN: z.string().optional(),
  VERCEL_TEAM_ID: z.string().optional(),
});

// Avoid crashing boot. Allow it to be optional for this phase.
export const parsedConfig = configSchema.safeParse(process.env);
export const config = parsedConfig.success ? parsedConfig.data : { VERCEL_API_TOKEN: undefined, VERCEL_TEAM_ID: undefined };
