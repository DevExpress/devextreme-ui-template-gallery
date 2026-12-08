import { test, expect } from '@playwright/test';
import {
  click,
  dblclick,
  typeText,
  forEachVariant,
  noEmbeddedSetup,
  openToolbarMenuOnMobile,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const { project } = process.env;
const BASE_URL = '/#/planning-task-list';
const TOOLBAR_HEADER = '.content .dx-toolbar .toolbar-header';

test.describe('Planning List', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Planning task list (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);
      const viewTabs = page.locator('.content .dx-toolbar .dx-tabs .dx-item');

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
      await click(page, TOOLBAR_HEADER); // for remove focus tab after click

      await expect(page.locator('body.dx-device-generic')).toHaveCount(1);
      await takeScreenshot(`planning-task-grid${postfix}`, 'body');
      await click(page, viewTabs.nth(1));
      await click(page, viewTabs.nth(0));
      await click(page, viewTabs.nth(1));
      await click(page, TOOLBAR_HEADER); // for remove focus tab after click
      await takeScreenshot(`planning-task-kanban${postfix}`, 'body');

      // In the narrow screen the menu button of the toolbar covers the Gantt tab. TestCafe
      // clicked through it, and its 400px Gantt etalon showed the Kanban board.
      if (screenMode[0] === 1280) {
        await dblclick(page, viewTabs.nth(2));
        await click(page, TOOLBAR_HEADER); // for remove focus tab after click
        await takeScreenshot(`planning-task-gantt${postfix}`, 'body');
      }
    });

    test(`Add task popup (${title})`, async ({ page }, testInfo) => {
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

      await openToolbarMenuOnMobile(page, screenMode);
      await click(page, '[aria-label="Add Task"]');
      await page.waitForTimeout(1000);

      const inputFields = page.locator('.form-editor-input.dx-texteditor-input');

      await typeText(page, inputFields.nth(3), '01/26/2023', { replace: true });
      await click(page, inputFields.nth(4));
      await typeText(page, inputFields.nth(4), '12/26/2023', { replace: true });
      await click(page, '.dx-toolbar.dx-popup-title'); // to remove focus from input

      if (project === 'react') {
        await forceResizeRecalculation(page, screenMode);
      }

      await takeScreenshot(`planning-task-add-task-popup${postfix}`, 'body');
      await dblclick(page, '[aria-label="Save"]');
      await takeScreenshot(`planning-task-add-task-popup-validate${postfix}`, 'body');
    });
  });
});
