/* eslint-disable no-await-in-loop */
import { test, expect } from '@playwright/test';
import {
  click,
  forEachVariant,
  toggleCommonConfiguration,
  setTheme,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const { project } = process.env;
const BASE_URL = '/#/planning-task-details';

// The page was disabled in the TestCafe run for every project, for these reasons.
const DISABLED_REASONS = {
  angular: 'No selector for Toolbar item on mobile device (bug)',
  react: 'Title width is different (screen width 400). Menu stays opened',
  vue: 'Title width is different (screen width 400)',
};

const setEmbedded = async (page, embed, screenMode) => {
  if (embed) {
    if (screenMode[0] === 400) {
      await click(page, '.view-wrapper .dx-icon-overflow');
    }

    await click(page, '.dx-button[aria-label=Refresh]');
  }
};

test.describe('Planning Details', () => {
  test.skip(true, DISABLED_REASONS[project]);

  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Planning task details form (${title})`, async ({ page }, testInfo) => {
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

      await expect(page.locator('.content .dx-toolbar-label', { hasText: 'Call to clarify customer requirements.' }).first())
        .toBeAttached();
      await takeScreenshot(`planning-task-details${postfix}`, 'body');
    });

    test(`Planning task details Form (${title})`, async ({ page }, testInfo) => {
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
      await page.waitForTimeout(1000);

      await takeScreenshot(`planning-task-form-readonly${postfix}`, '.dx-form');
      await click(page, '.dx-button[aria-label=Edit]');
      await takeScreenshot(`planning-task-form-edit${postfix}`, '.dx-form');
    });

    if (screenMode[0] === 400) {
      return;
    }

    test(`Planning task details tabpanel (${title})`, async ({ page }, testInfo) => {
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
      await page.waitForTimeout(timeoutSecond);

      const tabs = page.locator('.content .dx-tabpanel-tabs .dx-tab-text');
      const tabPanels = page.locator('.content .dx-tabpanel-container .dx-item[role=tabpanel]');
      const tabsCount = await tabs.count();

      for (let index = 0; index < tabsCount; index += 1) {
        const tab = tabs.nth(index);
        const tabName = (await tab.innerText()).toLowerCase();

        await click(page, tab);
        await takeScreenshot(`planning-task-form-tab-${tabName}${postfix}`, tabPanels.nth(index));
      }
    });
  });
});
