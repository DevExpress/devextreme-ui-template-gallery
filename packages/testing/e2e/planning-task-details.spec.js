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

const { project } = process.env;
const BASE_URL = '/#/planning-task-details';

// The page is disabled for every project: it differs between the apps, so the etalons that all
// of them share cannot be recorded yet.
const DISABLED_REASONS = {
  angular: 'The page differs in React and Vue, so the shared etalons are not recorded',
  react: 'The title is laid out differently, the dark theme form and the Messages tab differ',
  vue: 'The title is cut at a different width at 400, the Messages tab is shorter',
};

const setEmbedded = async (page, embed, screenMode) => {
  if (embed) {
    await openToolbarMenuOnMobile(page, screenMode);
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
