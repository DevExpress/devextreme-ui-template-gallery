import { test, expect } from '@playwright/test';
import {
  click,
  forEachVariant,
  openToolbarMenuOnMobile,
  toggleCommonConfiguration,
  setTheme,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const BASE_URL = '/#/planning-task-details';

const setEmbedded = async (page, embed, screenMode) => {
  if (embed) {
    await openToolbarMenuOnMobile(page, screenMode);
    await click(page, '.dx-button[aria-label=Refresh]');
  }
};

test.describe('Planning Details', () => {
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
        // eslint-disable-next-line no-await-in-loop
        const tabName = (await tab.innerText()).toLowerCase();

        // eslint-disable-next-line no-await-in-loop
        await click(page, tab);
        // eslint-disable-next-line no-await-in-loop
        await takeScreenshot(`planning-task-form-tab-${tabName}${postfix}`, tabPanels.nth(index));
      }
    });
  });
});
