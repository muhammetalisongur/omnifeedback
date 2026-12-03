/**
 * E2E: every theme honours the same options in a real browser
 *
 * The unit parity tests prove each option changes a theme's markup. These
 * tests check what a user actually sees and does: computed sizes, colors,
 * filters, the running countdown and real clicks.
 */

import { test, expect, type Page } from '@playwright/test';

const THEMES = ['none', 'headless', 'shadcn', 'mantine', 'chakra', 'mui', 'antd'];

/** scaleX of the countdown bar's fill (1 = full, 0 = empty) */
async function barScale(page: Page): Promise<number> {
  return page.locator('[data-of-toast-progress] > div, [data-testid="parity-toast"] [role="progressbar"] > div').first().evaluate((el) => {
    const transform = getComputedStyle(el).transform;
    if (transform === 'none') {
      const width = el.getBoundingClientRect().width;
      const parent = el.parentElement?.getBoundingClientRect().width ?? width;
      return parent === 0 ? 1 : width / parent;
    }
    return new DOMMatrix(transform).a;
  });
}

for (const theme of THEMES) {
  test.describe(`${theme}: option parity`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(theme === 'none' ? '/' : `/?adapter=${theme}`);
    });

    test('toast countdown runs, pauses on hover, then dismisses', async ({ page }) => {
      await page.getByTestId('parity-toast-hover').click();
      const toast = page.getByTestId('parity-toast');
      await expect(toast).toBeVisible();

      // Countdown bar in the requested color, shrinking
      const fill = page.locator('[data-of-toast-progress] > div, [data-testid="parity-toast"] [role="progressbar"] > div').first();
      await expect(fill).toBeVisible();
      if (theme !== 'none') {
        await expect(fill).toHaveCSS('background-color', 'rgb(255, 0, 0)');
      }
      await page.waitForTimeout(500);
      const running = await barScale(page);
      expect(running).toBeLessThan(0.95);

      // Hovering holds both the bar and the toast past its duration
      await toast.hover();
      const held = await barScale(page);
      await page.waitForTimeout(2000);
      expect(Math.abs((await barScale(page)) - held)).toBeLessThan(0.05);
      await expect(toast).toBeVisible();

      // Leaving lets it run out
      await page.mouse.move(5, 5);
      await expect(toast).toBeHidden({ timeout: 4000 });
    });

    test('loading toast spins until its promise settles', async ({ page }) => {
      await page.getByTestId('parity-toast-loading').click();
      const toast = page.getByTestId('parity-loading-toast');
      await expect(toast).toContainText('Uploading');
      const spinner = toast.locator('[data-of-toast-spinner]');
      await expect(spinner).toBeVisible();
      await expect(toast).toHaveAttribute('aria-busy', 'true');
      // It really turns (an animation, CSS or SMIL)
      const turning = await spinner.evaluate(
        (el) =>
          el.getAnimations({ subtree: true }).length > 0 || el.querySelector('animateTransform') !== null
      );
      expect(turning).toBe(true);

      await page.getByTestId('parity-toast-finish').click();
      await expect(toast).toContainText('Uploaded');
      await expect(spinner).toHaveCount(0);
      await expect(toast).not.toHaveAttribute('aria-busy', 'true');
    });

    test('loading blurs the page and can be cancelled', async ({ page }) => {
      await page.getByTestId('parity-loading').click();
      const blurred = page.locator('[style*="blur(6px)"]').first();
      await expect(blurred).toBeVisible();
      expect(await blurred.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('blur(6px)');

      await page.getByRole('button', { name: 'Stop loading' }).click();
      await expect(page.getByTestId('parity-result')).toHaveText('loading-cancelled');
    });

    test('progress draws stripes, custom colors and a ring', async ({ page }) => {
      await page.getByTestId('parity-progress').click();

      const striped = page.locator('.bg-striped, [class*="striped"]').first();
      await expect(striped).toBeVisible();
      expect(await striped.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('linear-gradient');
      expect(await striped.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');

      const green = page.locator('[style*="rgb(0, 128, 0)"]').first();
      await expect(green).toBeVisible();
      expect(await green.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(0, 128, 0)');

      const ring = page.locator('svg circle[style*="rgb(0, 0, 255)"]').first();
      await expect(ring).toBeVisible();
      expect(await ring.evaluate((el) => getComputedStyle(el).stroke)).toBe('rgb(0, 0, 255)');
      await expect(page.getByText('60%')).toBeVisible();
    });

    test('banner shows every action and each one works', async ({ page }) => {
      await page.getByTestId('parity-banner').click();
      await page.getByRole('button', { name: 'First action' }).click();
      await expect(page.getByTestId('parity-result')).toHaveText('banner-first');
      await page.getByRole('button', { name: 'Second action' }).click();
      await expect(page.getByTestId('parity-result')).toHaveText('banner-second');
    });

    test('drawer takes its custom size and pushes the page', async ({ page }) => {
      await page.getByTestId('parity-drawer').click();
      const content = page.getByTestId('parity-drawer-content');
      await expect(content).toBeVisible();
      await page.waitForTimeout(500);

      const panel = page.locator('[style*="width: 333px"]').first();
      await expect(panel).toBeVisible();
      expect(Math.round((await panel.boundingBox())?.width ?? 0)).toBe(333);
      await expect(panel).toContainText('Custom size');
      expect(await page.evaluate(() => document.body.style.transform)).toBe('translateX(333px)');
    });

    test('prompt shows its label and textarea rows', async ({ page }) => {
      await page.getByTestId('parity-prompt').click();
      const field = page.getByLabel('Your notes');
      await expect(field).toBeVisible();
      await expect(field).toHaveAttribute('rows', '7');
      await expect(field).toHaveAttribute('maxlength', '20');
      await expect(field).toBeFocused();
    });

    test('popconfirm keeps its offset and closes on an outside click', async ({ page }) => {
      const trigger = page.getByTestId('parity-popconfirm');
      await trigger.click();
      const message = page.getByText('Delete it?');
      await expect(message).toBeVisible();
      await page.waitForTimeout(300);

      // The panel sits above the trigger with roughly the requested gap
      const gap = await page.evaluate(() => {
        const triggerBox = document.querySelector('[data-testid="parity-popconfirm"]')?.getBoundingClientRect();
        const text = Array.from(document.querySelectorAll('body *')).find((el) => el.textContent === 'Delete it?' && el.children.length === 0);
        let panel = text as HTMLElement | null | undefined;
        while (panel && getComputedStyle(panel).position !== 'fixed' && getComputedStyle(panel).position !== 'absolute') {
          panel = panel.parentElement;
        }
        const box = panel?.getBoundingClientRect();
        if (!triggerBox || !box) {
          return -1;
        }
        return box.bottom <= triggerBox.top ? triggerBox.top - box.bottom : box.top - triggerBox.bottom;
      });
      expect(gap).toBeGreaterThanOrEqual(16);
      expect(gap).toBeLessThanOrEqual(32);

      await page.mouse.click(5, 5);
      await expect(message).toBeHidden();
      await expect(page.getByTestId('parity-result')).toHaveText('pop-cancelled');
    });
  });
}
