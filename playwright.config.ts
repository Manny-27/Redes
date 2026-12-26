import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "e2e",
  workers: 1,
  timeout: 50000,
  expect: { timeout: 4000 },
  use: {
    channel: "chrome",
    baseURL: "http://127.0.0.1:5188",
    viewport: { width: 1440, height: 960 },
    actionTimeout: 6000,
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 5188",
    url: "http://127.0.0.1:5188",
    reuseExistingServer: true,
  },
});
