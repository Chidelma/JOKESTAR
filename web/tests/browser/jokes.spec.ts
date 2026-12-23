import axe from 'axe-core'
import { expect, type Page, test } from '@playwright/test'

const open = async (page: Page) => {
  const categories = page.waitForResponse((response) => response.url().endsWith('/categories'))
  await page.goto('/')
  await (await categories).finished()
}

const choose = async (page: Page, category: string, count: string) => {
  await page.getByRole('combobox', { name: 'Category' }).click()
  await page.getByRole('option', { name: category }).click()
  await page.getByRole('textbox', { name: 'How many (1 to 9)' }).fill(count)
  await page.getByRole('textbox', { name: 'How many (1 to 9)' }).press('Tab')
  await page.getByRole('button', { name: 'Tell me jokes' }).click()
}

const picture = (page: Page, name: string) =>
  page.screenshot({ path: `dist/screenshots/${test.info().project.name}-${name}.png`, fullPage: true })

const tooWide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)

const numberColumn = (page: Page) =>
  page.locator('w-list-item').first().evaluate((row) => {
    const text = row.querySelector('.joke') as Element
    return text.getBoundingClientRect().left - row.getBoundingClientRect().left
  })

const violations = async (page: Page) => {
  await page.evaluate(axe.source)
  return await page.evaluate(async () => {
    const result = await (globalThis as unknown as { axe: typeof axe }).axe.run()
    return result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(' ')}`)
  })
}

test('tells the chosen number of different jokes', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  await open(page)
  await expect(page.getByRole('heading', { name: 'Fresh jokes, no repeats' })).toBeVisible()
  await picture(page, 'start')
  await page.getByRole('combobox', { name: 'Category' }).click()
  await expect(page.getByRole('option', { name: 'coding' })).toBeVisible()
  await picture(page, 'menu')
  await page.keyboard.press('Escape')
  await choose(page, 'coding', '4')
  const jokes = page.locator('.joke')
  await expect(jokes).toHaveCount(4)
  expect(new Set(await jokes.allTextContents()).size).toBe(4)
  await choose(page, 'Any category', '9')
  await expect(jokes).toHaveCount(9)
  expect(new Set(await jokes.allTextContents()).size).toBe(9)
  await picture(page, 'jokes')
  await expect(page.getByRole('region', { name: 'Your choice' })).toHaveCSS('border-top-width', '1px')
  expect(await numberColumn(page)).toBeLessThan(80)
  expect(await tooWide(page)).toBeLessThanOrEqual(0)
  expect(problems).toEqual([])
})

test('says why when a category is too small', async ({ page }) => {
  await open(page)
  await choose(page, 'food', '5')
  await expect(page.getByRole('alert')).toContainText('Only 3 different jokes were found.')
  await picture(page, 'problem')
  await choose(page, 'food', '3')
  await expect(page.locator('.joke')).toHaveCount(3)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('has no accessibility violation with jokes on the page', async ({ page }) => {
  await open(page)
  await choose(page, 'coding', '4')
  await expect(page.locator('.joke')).toHaveCount(4)
  expect(await violations(page)).toEqual([])
})
