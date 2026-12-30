import { test, expect } from '@playwright/test';
import {
  click,
  forEachVariant,
  noEmbeddedSetup,
  toggleCommonConfiguration,
  setTheme,
  removeFocus,
  createScreenshotChecker,
} from './helpers.js';
import { screenModes, timeoutSecond } from '../config.js';

const BASE_URL = '/#/analytics-sales-analysis';

test.describe('Analytics Sales Analysis', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Analytics Sales Analysis (${title})`, async ({ page }, testInfo) => {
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
      await removeFocus(page);

      await expect(page.locator('body.dx-device-generic')).toHaveCount(1);
      await takeScreenshot(`analytics-sales-analysis-month${postfix}`, 'body');

      // The period selector is shown in the wide screen only.
      if (screenMode === screenModes[0]) {
        await click(page, '.sales-filter .dx-dropdownbutton');
        await click(page, page.locator('.dx-dropdownbutton-popup-wrapper .dx-list .dx-list-item').nth(0));
        await removeFocus(page, timeoutSecond);

        await takeScreenshot(`analytics-sales-analysis-day${postfix}`, 'body');
      }
    });
  });
});
