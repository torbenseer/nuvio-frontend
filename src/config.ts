import { z } from "zod";

const runtimeConfigSchema = z.object({
  apiBaseUrl: z.string().url(),
  appEnv: z.string().default("local"),
  defaultLocale: z.enum(["de", "en"]).default("de"),
});

export type RuntimeConfig = z.infer<typeof runtimeConfigSchema>;

export function loadRuntimeConfig(env = import.meta.env): RuntimeConfig {
  const apiBaseUrl = env.VITE_API_BASE_URL || (env.MODE === "test" ? "http://nuvio.test" : undefined);

  return runtimeConfigSchema.parse({
    apiBaseUrl,
    appEnv: env.VITE_APP_ENV,
    defaultLocale: env.VITE_DEFAULT_LOCALE,
  });
}
