import { defineConfig } from '@playwright/test';

// Usa o Chrome já instalado e o banco de teste local. Nunca toca na conta real.
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 3,
  use: { baseURL: 'http://localhost:5174', channel: 'chrome' },
  webServer: { command: 'node scripts/app-teste.mjs', url: 'http://localhost:5174', reuseExistingServer: true },
});
