import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  testMatch: "real-backend.spec.ts",
  fullyParallel: false,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:5175",
    trace: "on-first-retry",
  },
  webServer: [
    {
      command:
        "APP_URL=http://127.0.0.1:8000 FRONTEND_URL=http://127.0.0.1:5175 CORS_ALLOWED_ORIGINS=http://127.0.0.1:5175 SANCTUM_STATEFUL_DOMAINS=127.0.0.1:5175,127.0.0.1,localhost:5175,localhost php artisan serve --host=127.0.0.1 --port=8000",
      cwd: "../backend",
      url: "http://127.0.0.1:8000/api/status",
      reuseExistingServer: false,
    },
    {
      command: "VITE_API_BASE_URL=http://127.0.0.1:8000 npm run dev -- --host 127.0.0.1 --port 5175",
      url: "http://127.0.0.1:5175",
      reuseExistingServer: false,
    },
  ],
  projects: [{ name: "real-backend", use: { ...devices["Desktop Chrome"] } }],
});
