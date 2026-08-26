import { chromium } from 'playwright-core'
import { preview } from 'vite'

const previewServer = await preview({
  preview: { host: '127.0.0.1', port: 4174, strictPort: true },
  logLevel: 'silent',
})
const BASE_URL = 'http://127.0.0.1:4174'
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
})

function assert(condition, message) {
  if (!condition) throw new Error(message)
}

try {
  for (const width of [375, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await page.getByRole('heading', { name: 'Give your idea a clearer shape.' }).waitFor()
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    assert(dimensions.content <= dimensions.viewport + 1, `Home page overflows at ${width}px: ${dimensions.content}px content`)
    await page.close()
  }

  const mobile = await browser.newPage({ viewport: { width: 375, height: 844 } })
  await mobile.goto(BASE_URL, { waitUntil: 'networkidle' })
  await mobile.getByRole('button', { name: 'Scope my idea' }).click()
  assert(await mobile.getByRole('button', { name: /Audience/ }).isDisabled(), 'Future steps can bypass validation')
  await mobile.getByRole('button', { name: 'Save & continue' }).click()
  await mobile.getByText('Add a response to continue.').waitFor()
  assert(await mobile.locator('textarea').getAttribute('aria-invalid') === 'true', 'Textarea did not expose its invalid state')

  const draftIdea = 'A focused documentary about overlooked urban wildlife communities.'
  await mobile.locator('textarea').fill(draftIdea)
  await mobile.reload({ waitUntil: 'networkidle' })
  await mobile.getByRole('button', { name: 'Continue scope' }).click()
  await mobile.getByRole('button', { name: /Idea/ }).click()
  assert(await mobile.locator('textarea').inputValue() === draftIdea, 'Session draft did not survive reload')
  await mobile.getByRole('button', { name: 'Return to the Lunim Scope home page' }).click()
  mobile.once('dialog', dialog => dialog.dismiss())
  await mobile.getByRole('button', { name: 'Explore with an example' }).click()
  await mobile.getByRole('button', { name: 'Continue scope' }).click()
  await mobile.getByRole('button', { name: /Idea/ }).click()
  assert(await mobile.locator('textarea').inputValue() === draftIdea, 'Dismissing example replacement did not preserve the draft')
  await mobile.close()

  const flowContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] })
  const flow = await flowContext.newPage()
  await flow.goto(BASE_URL, { waitUntil: 'networkidle' })
  await flow.getByRole('button', { name: 'Explore with an example' }).click()
  for (let step = 0; step < 3; step += 1) {
    await flow.getByRole('button', { name: 'Save & continue' }).click()
  }
  await flow.getByRole('button', { name: 'Build my scope' }).click()
  await flow.getByText('Directional signal profile').waitFor({ timeout: 10000 })
  await flow.getByText('Idea clarity').waitFor()
  assert((await flow.getByText('/ 100').count()) === 0, 'Pseudo-precise numeric score is still visible')

  await flow.getByRole('button', { name: 'Copy brief' }).click()
  await flow.getByText('Brief copied to your clipboard.').waitFor()
  const clipboardText = await flow.evaluate(() => navigator.clipboard.readText())
  assert(clipboardText.includes('LUNIM SCOPE — PROJECT BRIEF'), 'Clipboard feedback appeared without the brief content')

  const downloadPromise = flow.waitForEvent('download')
  await flow.getByRole('button', { name: 'Download brief' }).click()
  const download = await downloadPromise
  assert(download.suggestedFilename() === 'lunim-scope-brief.txt', 'Unexpected downloaded filename')

  for (const width of [375, 768, 1024, 1440]) {
    await flow.setViewportSize({ width, height: 900 })
    const resultDimensions = await flow.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }))
    assert(resultDimensions.content <= resultDimensions.viewport + 1, `Result overflows at ${width}px: ${resultDimensions.content}px content`)
    for (const actionName of ['Refine answers', 'Copy brief', 'Download brief']) {
      const box = await flow.getByRole('button', { name: actionName }).boundingBox()
      assert(box && box.x >= 0 && box.x + box.width <= width + 1, `${actionName} is obscured at ${width}px`)
    }
  }

  await flow.getByRole('button', { name: 'Refine answers' }).click()
  await flow.getByRole('heading', { name: 'What are you hoping to bring into the world?' }).waitFor()
  assert((await flow.locator('textarea').inputValue()).startsWith('A short-form documentary'), 'Refinement did not preserve answers')
  const formDimensions = await flow.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }))
  assert(formDimensions.content <= formDimensions.viewport + 1, `Form overflows at 375px: ${formDimensions.content}px content`)
  await flowContext.close()

  console.log('UX verification passed: validation, draft safety, completion, feedback, refinement, and responsive home/result layouts.')
} finally {
  await browser.close()
  await previewServer.close()
}
