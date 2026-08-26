import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const previewServer = await preview({
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  logLevel: 'silent',
})
const baseUrl = 'http://127.0.0.1:4173'

// Local runs use system Chrome; elsewhere (e.g. CI) fall back to Playwright's
// own chromium by omitting executablePath.
const WINDOWS_CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const chromePath = process.env.CHROME_PATH || (existsSync(WINDOWS_CHROME) ? WINDOWS_CHROME : undefined)
const browser = await chromium.launch({
  ...(chromePath ? { executablePath: chromePath } : {}),
  headless: true,
})

const output = 'screenshots'
await mkdir(output, { recursive: true })

try {
  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 })
  await desktop.goto(baseUrl, { waitUntil: 'networkidle' })
  await desktop.screenshot({ path: `${output}/01-landing-page.png`, fullPage: false })

  await desktop.getByRole('button', { name: 'Explore with an example' }).click()
  await desktop.getByRole('heading', { name: 'What are you hoping to bring into the world?' }).waitFor()
  await desktop.waitForTimeout(700)
  await desktop.screenshot({ path: `${output}/02-guided-question.png`, fullPage: false })

  for (let step = 0; step < 3; step += 1) {
    await desktop.getByRole('button', { name: 'Save & continue' }).click()
  }
  await desktop.getByRole('button', { name: 'Build my scope' }).click()
  await desktop.getByText('Your project scope').waitFor({ timeout: 10000 })
  await desktop.waitForTimeout(700)
  await desktop.screenshot({ path: `${output}/03-result-overview.png`, fullPage: false })

  const assumptions = desktop.locator('.assumptions')
  await assumptions.scrollIntoViewIfNeeded()
  await assumptions.screenshot({ path: `${output}/04-visible-assumptions.png` })

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })
  await mobile.goto(baseUrl, { waitUntil: 'networkidle' })
  await mobile.getByRole('button', { name: 'Explore with an example' }).click()
  await mobile.getByRole('heading', { name: 'What are you hoping to bring into the world?' }).waitFor()
  await mobile.waitForTimeout(700)
  await mobile.screenshot({ path: `${output}/05-mobile-guided-question.png`, fullPage: false })

  console.log('Captured five screenshots in screenshots/.')
} finally {
  await browser.close()
  await previewServer.close()
}
