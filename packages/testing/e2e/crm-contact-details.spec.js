import { test, expect } from '@playwright/test';
import {
  click,
  forEachVariant,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const BASE_URL = '/#/crm-contact-details';
const TAB_NAMES = ['Tasks', 'Activities', 'Opportunities', 'Notes', 'Messages'];

const setEmbedded = async (page, embed, screenMode) => {
  if (embed) {
    if (screenMode[0] === 400) {
      await click(page, '.view-wrapper .toolbar-details .dx-icon-overflow');
      await page.waitForTimeout(500);
      await click(page, '.dx-popup-content .dx-button[aria-label=Refresh]');
    } else {
      await click(page, '.dx-button[aria-label=Refresh]');
    }
  }
};

test.describe('Contact Details', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    // The screenshot tests of this page are disabled. The Vue app also has no selector for the
    // toolbar item on the mobile device (bug), which setEmbedded clicks at 400px.
    test.skip(`Crm contact details (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        setEmbedded,
        screenMode,
        timeoutSecond,
        true,
      );
      await setTheme(page, themeMode);

      await page.setViewportSize({ width: 1285, height: 810 });
      await page.setViewportSize({ width: screenMode[0] + 1, height: screenMode[1] + 1 });
      await page.setViewportSize({ width: screenMode[0], height: screenMode[1] });
      await click(page, '.dx-drawer-content');
      await expect(page.locator('.content .dx-toolbar-label', { hasText: 'Sammy Hill' }).first()).toBeAttached();
      await takeScreenshot(`crm-contact-details${postfix}`, 'body');
    });

    test.skip(`Crm contact details Form (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        setEmbedded,
        screenMode,
        timeoutSecond,
      );
      await setTheme(page, themeMode);

      await takeScreenshot(`crm-form-readonly${postfix}`, '.left');
      await click(page, '.dx-button[aria-label=Edit]');
      await takeScreenshot(`crm-form-edit${postfix}`, '.left');
    });

    if (screenMode[0] === 400) {
      return;
    }

    test.skip(`Crm contact details tabpanel (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        setEmbedded,
        screenMode,
        timeoutSecond,
      );
      await setTheme(page, themeMode);
      await forceResizeRecalculation(page, screenMode);
      await page.waitForTimeout(1000);

      const tabs = page.locator('.content .dx-tabpanel-tabs .dx-tab-text');

      for (let i = 0; i < TAB_NAMES.length; i += 1) {
        // eslint-disable-next-line no-await-in-loop
        await click(page, tabs.filter({ hasText: new RegExp(TAB_NAMES[i], 'i') }));
        // eslint-disable-next-line no-await-in-loop
        await page.waitForTimeout(1000);
        // eslint-disable-next-line no-await-in-loop
        await takeScreenshot(
          `crm-form-tab-${TAB_NAMES[i].toLowerCase()}${postfix}`,
          '.content .dx-tabpanel[role=tabpanel]',
        );
      }
    });

    test(`Crm contact details does not duplicate rows when dragging (${title})`, async ({ page }) => {
      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        setEmbedded,
        screenMode,
        timeoutSecond,
      );
      await setTheme(page, themeMode);
      await forceResizeRecalculation(page, screenMode);
      await page.waitForTimeout(1000);

      const tabs = page.locator('.content .dx-tabpanel-tabs .dx-tab-text');

      await click(page, tabs.filter({ hasText: new RegExp(TAB_NAMES[0], 'i') }));

      const dragIcons = page.locator('span.dx-datagrid-drag-icon');
      const itemCount = await dragIcons.count();

      await dragIcons.nth(3).dragTo(dragIcons.nth(1));
      await expect(dragIcons).toHaveCount(itemCount);
    });
  });
});
