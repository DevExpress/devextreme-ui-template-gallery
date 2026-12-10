import { test } from '@playwright/test';
import {
  click,
  compileDateValue,
  forEachVariant,
  noEmbeddedSetup,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  removeFocus,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const BASE_URL = '/#/planning-scheduler';

test.describe('Planning Scheduler', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Planning Scheduler (${title})`, async ({ page }, testInfo) => {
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
      await page.waitForTimeout(1000);
      await removeFocus(page);

      await takeScreenshot(`planning-scheduler${postfix}`, 'body');

      // The TestCafe test compared the screen mode, an array, with 1280 and never got here.
      if (screenMode[0] === 1280) {
        // Material and Fluent show the views in a drop-down; only the generic theme shows tabs.
        await click(page, '.dx-scheduler-view-switcher-dropdown-button');
        await click(page, '.dx-list-item[title="Month"]');
        await click(page, `.dx-calendar-cell[data-value="${compileDateValue()}"]`);
        await removeFocus(page);
        await takeScreenshot(`planning-scheduler-month-view${postfix}`, 'body');
      }
    });
  });
});
