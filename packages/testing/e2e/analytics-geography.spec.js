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

const { project } = process.env;
const BASE_URL = '/#/analytics-geography';

test.describe('Analytics Geography', () => {
  // Disabled in the TestCafe run as well.
  test.skip(project === 'react', 'Menu contents disappear after item click (screen width 400)');

  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Analytics Geography (${title})`, async ({ page }, testInfo) => {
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
      await forceResizeRecalculation(page, screenMode);
      await setTheme(page, themeMode);
      await click(page, '.content .dx-toolbar .toolbar-header'); // for remove focus tab after click

      await expect(page.locator('body.dx-device-generic')).toHaveCount(1);
      await removeFocus(page); // wait while scrollbar removed
      await takeScreenshot(`analytics-geography-all${postfix}`, 'body');
      await openToolbarMenuOnMobile(page, screenMode);
      await click(page, page.locator('.dx-tabs .dx-item').nth(3));
      await page.waitForTimeout(timeoutSecond);
      await takeScreenshot(`analytics-geography-year${postfix}`, 'body');
    });
  });
});
