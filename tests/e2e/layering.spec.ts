/**
 * E2E: one z-index scale for every layer and every theme
 *
 * A drawer opens a modal, and the modal fires a toast. Hit-testing with
 * document.elementFromPoint proves what is really painted on top: the modal
 * above the (full-size) drawer, the toast above both.
 */

import { test, expect, type Page, type Locator } from '@playwright/test';

const ADAPTERS = ['none', 'headless', 'shadcn', 'mantine', 'chakra', 'mui', 'antd'];

/** Whether the element painted at the center of `locator` belongs to it */
async function isOnTopAtCenter(page: Page, locator: Locator): Promise<boolean> {
  const box = await locator.boundingBox();
  if (!box) {
    return false;
  }
  const handle = await locator.elementHandle();
  return page.evaluate(
    ({ x, y, target }) => {
      const hit = document.elementFromPoint(x, y);
      return hit !== null && target !== null && (target === hit || target.contains(hit));
    },
    { x: box.x + box.width / 2, y: box.y + box.height / 2, target: handle }
  );
}

for (const adapter of ADAPTERS) {
  test(`${adapter}: modal from a drawer is above it, and a toast is above both`, async ({ page }) => {
    await page.goto(adapter === 'none' ? '/' : `/?adapter=${adapter}`);

    await page.getByTestId('layering-open-drawer').click();
    const drawerContent = page.getByTestId('layering-drawer-content');
    await expect(drawerContent).toBeVisible();
    await page.waitForTimeout(400);

    await page.getByTestId('layering-open-modal').click();
    const modalContent = page.getByTestId('layering-modal-content');
    await expect(modalContent).toBeVisible();
    await page.waitForTimeout(400);

    // The full-size drawer covers the whole viewport, so the modal's center is
    // over the drawer: the modal must be the element painted there
    await expect.poll(() => isOnTopAtCenter(page, modalContent)).toBe(true);
    // And the drawer is not reachable at that point
    await expect.poll(() => isOnTopAtCenter(page, drawerContent)).toBe(false);

    await page.getByTestId('layering-fire-toast').click();
    const toast = page.getByTestId('layering-toast');
    await expect(toast).toBeVisible();
    await page.waitForTimeout(400);

    // The toast sits over the drawer and the modal backdrop
    await expect.poll(() => isOnTopAtCenter(page, toast)).toBe(true);
    await expect.poll(() => isOnTopAtCenter(page, modalContent)).toBe(true);
  });
}
