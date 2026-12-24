import { defineConfig } from '@playwright/test'

const preview = process.env.FORM_PREVIEW_URL
const local = 'http://127.0.0.1:5173'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: preview || local,
    viewport: { width: 1440, height: 1000 },
    trace: 'retain-on-failure',
  },
  webServer: preview
    ? undefined
    : {
        command: 'npm run dev -- --host 127.0.0.1',
        url: local,
        reuseExistingServer: true,
        timeout: 30000,
      },
})
