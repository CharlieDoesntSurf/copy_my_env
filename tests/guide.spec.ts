import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

async function openOriginalPrompt(page: Page) {
  const title = { name: 'Original prompt', exact: true }
  const link = page.getByRole('navigation', { name: 'Main' }).getByRole('link', title)
  await expect(link).toHaveAttribute('href', '#original-prompt')
  await link.click()
  await expect(page).toHaveURL(/#original-prompt$/)
  await expect(page.getByRole('heading', title)).toBeVisible()
  await expect(page.getByRole('article').getByText('Okay, we have a new project.')).toBeVisible()
  await expect(page.locator('ol').first().locator(':scope > li')).toHaveCount(10)
  await expect(page.getByRole('button', { name: 'Copy prompt', exact: true })).toBeVisible()
}

for (const width of [1440, 390, 320, 768]) {
  test('guide and steps at ' + width, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (response) => {
      if (response.status() >= 400) errors.push(response.url())
    })
    await page.setViewportSize({ width, height: width > 768 ? 1024 : 850 })
    await page.goto('./')
    await expect(page.getByRole('checkbox')).toHaveCount(10)
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: info.outputPath('setup.png') })
    for (const button of await page.locator('.row-button').all()) await button.click()
    await expect(page.locator('.step-body:visible')).toHaveCount(10)
    await page.getByRole('button', { name: 'Enlarge', exact: true }).click()
    await expect(page.getByRole('dialog').locator('img')).toHaveJSProperty('naturalWidth', 1440)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await expect(page.locator('.connections>div')).toHaveCount(6)
    await page.getByRole('link', { name: 'App rules' }).click()
    await expect(page.locator('.file-source')).toContainText('Development rules')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.screenshot({ path: info.outputPath('files.png') })
    await page.getByRole('link', { name: 'Prompts', exact: true }).click()
    await page.getByRole('link', { name: 'Build Field Notes in one shot' }).click()
    await expect(page.locator('pre')).toContainText('working app called Field Notes')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('link', { name: 'Supabase', exact: true }).click()
    await expect(page.locator('.diagram-open img')).toHaveJSProperty('naturalWidth', 1440)
    await page.screenshot({ path: info.outputPath('access.png') })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.getByRole('link', { name: 'Configure Supabase access' }).click()
    await expect(page.locator('#body-supabase')).toBeVisible()
    await openOriginalPrompt(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.screenshot({ path: info.outputPath('original.png') })
    expect(errors).toEqual([])
  })
}

test('progress, completion, persistent reload and reset', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('checkbox').first().check({ force: true })
  await page.reload()
  await expect(page.locator('.count')).toContainText('1 / 10')
  await page.getByRole('button', { name: /Resume setup/ }).click()
  await expect(page.locator('.row-button').nth(1)).toBeFocused()
  await page.getByText('Complete & continue').click()
  await expect(page.locator('#body-editor')).toBeVisible()
  for (const checkbox of await page.getByRole('checkbox').all())
    await checkbox.check({ force: true })
  await expect(page.locator('.completion')).toContainText('All ten steps complete')
  await page.getByRole('button', { name: 'Reset progress' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.locator('.count')).toContainText('10 / 10')
  await page.getByRole('button', { name: 'Reset progress' }).click()
  await page.getByRole('button', { name: 'Reset checklist' }).click()
  await page.reload()
  await expect(page.locator('.count')).toContainText('0 / 10')
})

test('copy controls use the original templates', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('./')
  await page.getByRole('button', { name: 'Copy setup prompt' }).click()
  await expect(page.getByText('Copied!')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    readFileSync('prompt_styles/setup.md', 'utf8').trim(),
  )
  await page.goto('./#files/project_context/app/.env.example')
  await page.getByRole('button', { name: 'Copy file' }).click()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    readFileSync('project_context/app/.env.example', 'utf8'),
  )
  await openOriginalPrompt(page)
  await page.getByRole('button', { name: 'Copy prompt', exact: true }).click()
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(
    readFileSync('prompt_styles/original.md', 'utf8').trim(),
  )
})

test('all embedded README links resolve in the starter library', async ({ page }) => {
  await page.goto('./#files')
  const paths = await page
    .locator('.file-tree a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!))
  expect(paths.length).toBeGreaterThanOrEqual(35)
  for (const path of paths.filter((path) => path.endsWith('README.md'))) {
    await page.goto('./' + path)
    await expect(page.locator('.file-bar a')).toHaveText(path.slice(7))
    const links = await page
      .locator('article a[href^="#"]')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
    for (const target of links) expect(paths, path).toContain(target)
  }
})

test('standalone file opens offline with its fonts, images, prompts and diagram', async ({
  page,
  context,
}) => {
  const { pathToFileURL } = await import('node:url')
  await context.setOffline(true)
  await page.goto(pathToFileURL('dist/guide.html').href)
  await expect(page.getByRole('checkbox')).toHaveCount(10)
  await expect(page.locator('.hero img')).toHaveJSProperty('naturalWidth', 1536)
  await page.getByRole('button', { name: 'Understand Codex permissions' }).click()
  await page.getByRole('button', { name: 'Enlarge', exact: true }).click()
  await expect(page.getByRole('dialog').locator('img')).toHaveJSProperty('naturalWidth', 1440)
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Prompts', exact: true }).click()
  await expect(page.locator('pre')).toContainText('Help me set up this Mac')
  await openOriginalPrompt(page)
  expect(
    await page.evaluate(async () => {
      await document.fonts.ready
      return document.fonts.check('16px Geist') && document.fonts.check('16px "Geist Mono"')
    }),
  ).toBe(true)
})
