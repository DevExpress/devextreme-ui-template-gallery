import { test, expect } from '@playwright/test';
import {
  click,
  forEachVariant,
  noEmbeddedSetup,
  openToolbarMenuOnMobile,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  removeFocus,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const BASE_URL = '/#/analytics-dashboard';

test.describe('Analytics Dashboard', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Analytics Dashboard (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        noEmbeddedSetup,
        screenMode,
        timeoutSecond,
        false,
      );

      await setTheme(page, themeMode);
      await forceResizeRecalculation(page, screenMode);
      await page.waitForTimeout(1000);
      await removeFocus(page, 0); // for remove focus tab after click

      await expect(page.locator('body.dx-device-generic')).toHaveCount(1);
      await takeScreenshot(`analytics-dashboard-all${postfix}`, 'body');
      await openToolbarMenuOnMobile(page, screenMode);
      await click(page, page.locator('.dx-tabs .dx-item').nth(3).locator('.dx-tab-text'));
      await page.waitForTimeout(1000);
      await removeFocus(page, 0); // for remove focus tab after click
      await takeScreenshot(`analytics-dashboard-year${postfix}`, 'body');
    });
  });
});
