const { defineConfig } = require('@playwright/test')

module.exports = defineConfig({
  testDir: './tests',
  // all tests share one database, so they must run one at a time
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    // uses the Chrome that is already installed on the computer
    channel: 'chrome',
    trace: 'retain-on-failure',
  },
  // Servers that are already running are never reused: they could be
  // connected to the real database.
  webServer: [
    {
      command: 'npm run start:test',
      cwd: '../../part4/bloglist',
      url: 'http://localhost:3003/api/blogs',
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev -- --port 5173 --strictPort',
      cwd: '../bloglist-frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
    },
  ],
})
