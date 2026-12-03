/**
 * E2E: every theme adapter in a real browser
 *
 * jsdom has no layout, so it cannot tell where a real click outside a dialog
 * lands (the shadcn overlay used to swallow it). These tests open each
 * overlay with every adapter and close it the way a user does.
 */

import { test, expect, type Page } from '@playwright/test';

const ADAPTERS = ['none', 'headless', 'shadcn', 'mantine', 'chakra', 'mui', 'antd'];

/** Click near the bottom-left corner, outside any centered or right-side panel */
async function clickOutside(page: Page): Promise<void> {
  const viewport = page.viewportSize() ?? { width: 1280, height: 720 };
  await page.mouse.click(12, viewport.height - 12);
}

for (const adapter of ADAPTERS) {
  test.describe(`${adapter} adapter`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(adapter === 'none' ? '/' : `/?adapter=${adapter}`);
    });

    test('modal closes on Escape and on an outside click', async ({ page }) => {
      const content = page.getByTestId('modal-content');

      await page.getByTestId('trigger-modal-basic').click();
      await expect(content).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(content).toBeHidden();

      await page.getByTestId('trigger-modal-basic').click();
      await expect(content).toBeVisible();
      await page.waitForTimeout(300);
      await clickOutside(page);
      await expect(content).toBeHidden();
    });

    test('drawer closes on an outside click', async ({ page }) => {
      const content = page.getByTestId('drawer-content');

      await page.getByTestId('trigger-drawer').click();
      await expect(content).toBeVisible();
      await page.waitForTimeout(400);
      await clickOutside(page);
      await expect(content).toBeHidden();
    });

    test('sheet closes on Escape', async ({ page }) => {
      const content = page.getByTestId('sheet-content');

      await page.getByTestId('trigger-sheet').click();
      await expect(content).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(content).toBeHidden();
    });

    test('confirm resolves true and false', async ({ page }) => {
      const result = page.getByTestId('confirm-result');

      await page.getByTestId('trigger-confirm-basic').click();
      await page.getByRole('button', { name: /^confirm$/i }).click();
      await expect(result).toHaveText('confirmed');

      await page.getByTestId('trigger-confirm-basic').click();
      await page.getByRole('button', { name: /^cancel$/i }).click();
      await expect(result).toHaveText('cancelled');
    });

    test('prompt validates, then resolves with the typed value', async ({ page }) => {
      const result = page.getByTestId('prompt-result');

      await page.getByTestId('trigger-prompt').click();
      const input = page.getByRole('textbox');
      await expect(input).toBeVisible();

      await page.getByRole('button', { name: /^ok$/i }).click();
      await expect(page.getByText('This field is required')).toBeVisible();

      await input.fill('Ada');
      await input.press('Enter');
      await expect(result).toHaveText('value:Ada');
    });
  });
}
