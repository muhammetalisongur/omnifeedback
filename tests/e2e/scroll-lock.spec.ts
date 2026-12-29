/**
 * E2E: the page scrolls again after a confirm or prompt closes, in every theme
 */

import { test, expect } from '@playwright/test';

const THEMES = ['none', 'headless', 'shadcn', 'mantine', 'chakra', 'mui', 'antd'];

for (const theme of THEMES) {
  for (const trigger of ['trigger-confirm-basic', 'trigger-prompt']) {
    test(`${theme}: ${trigger} holds the page and lets it go again`, async ({ page }) => {
      await page.goto(theme === 'none' ? '/' : `/?adapter=${theme}`);
      await page.getByTestId(trigger).click();
      const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'));
      await expect(dialog).toBeVisible();
      await expect(page.locator('body')).toHaveCSS('overflow-y', 'hidden');

      await page.keyboard.press('Escape');
      await expect(dialog).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow-y', 'visible');
      await expect(page.locator('body')).toHaveCSS('position', 'static');
    });
  }
}
