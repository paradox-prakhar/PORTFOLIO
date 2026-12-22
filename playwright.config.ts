import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  timeout: 90000,
  workers: 1,
  expect: { timeout: 15000 },
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
    channel: process.env.PW_CHANNEL || "chrome",
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: "npm run dev",
        url: "http://127.0.0.1:3000",
        reuseExistingServer: true,
        timeout: 120000,
      },
});
