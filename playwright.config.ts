import { defineConfig } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4327",
    colorScheme: "light",
    reducedMotion: "reduce",
    launchOptions: executablePath ? { executablePath, args: ["--no-sandbox"] } : undefined,
  },
  webServer: [
    { command: "node tools/test-server.ts", env: { STARTER_BROWSER_PORT: "4326" }, url: "http://127.0.0.1:4326", reuseExistingServer: false },
    { command: "node tools/test-server.ts", env: { SITE_FIXTURE: "studio", STARTER_BROWSER_DIST: ".test-dist-studio" }, url: "http://127.0.0.1:4327", reuseExistingServer: false },
    { command: "node tools/test-server.ts", env: { SITE_FIXTURE: "consent", STARTER_BROWSER_PORT: "4328", STARTER_BROWSER_DIST: ".test-dist-consent" }, url: "http://127.0.0.1:4328", reuseExistingServer: false },
    { command: "node tools/test-server.ts", env: { SITE_FIXTURE: "editorial", STARTER_BROWSER_PORT: "4329", STARTER_BROWSER_DIST: ".test-dist-editorial" }, url: "http://127.0.0.1:4329", reuseExistingServer: false },
    { command: "node tools/test-server.ts", env: { SITE_FIXTURE: "portfolio", STARTER_BROWSER_PORT: "4330", STARTER_BROWSER_DIST: ".test-dist-portfolio" }, url: "http://127.0.0.1:4330", reuseExistingServer: false },
  ],
});
