import { defineConfig, devices } from '@playwright/test';

// Testler her zaman derlenmiş siteye (dist) karşı, geliştirme sunucusuyla çakışmayan bir portta çalışır.
const PORT = 4329;

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 180_000,
  },
  projects: [
    { name: 'masaustu', use: { ...devices['Desktop Chrome'] } },
    { name: 'telefon', use: { ...devices['Pixel 5'], viewport: { width: 360, height: 780 } } },
  ],
});
