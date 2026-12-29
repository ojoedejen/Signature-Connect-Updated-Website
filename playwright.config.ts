import { defineConfig } from '@playwright/test'
import { randomBytes, scryptSync } from 'node:crypto'

const baseURL = 'http://127.0.0.1:34771'
const password = (process.env.TEST_PASS ||= randomBytes(16).toString('hex'))
const salt = randomBytes(16).toString('hex')
export default defineConfig({
  testMatch: '**/tests/*.spec.ts',
  timeout: 120000,
  workers: 1,
  use: {
    actionTimeout: 10000,
    baseURL,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command:
      'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 34771',
    url: baseURL,
    env: {
      DATABASE_URL: '',
      SQLITE_PATH: '.data/test-' + salt + '.sqlite',
      APP_URL: baseURL,
      STAFF_USERNAME: 'qa',
      STAFF_PASSWORD_HASH:
        salt + ':' + scryptSync(password, salt, 64).toString('hex'),
      WHATSAPP_TOKEN: '',
      AI_API_KEY: '',
      GEMINI_API_KEY: '',
      WHATSAPP_TEST_TEMPLATE: '',
      WHATSAPP_TEST_RECIPIENT: '',
      WHATSAPP_PHONE_NUMBER_ID: '',
      WHATSAPP_APP_SECRET: '',
      WHATSAPP_VERIFY_TOKEN: '',
      CRON_SECRET: '',
    },
  },
})
