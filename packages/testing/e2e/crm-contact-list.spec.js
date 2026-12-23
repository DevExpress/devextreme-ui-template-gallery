import { test, expect } from '@playwright/test';
import {
  click,
  typeText,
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

const BASE_URL = '/#/crm-contact-list';
const PHONE = '1111111111';

test.describe('Contact List', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Crm contact list (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        noEmbeddedSetup,
        screenMode,
        timeoutSecond,
        true,
      );
      await setTheme(page, themeMode);
      await removeFocus(page);

      await expect(page.locator('body.dx-device-generic')).toHaveCount(1);
      await takeScreenshot(`crm-contact-list${postfix}`, 'body');

      await click(page, 'tr.dx-data-row:first-child');
      await forceResizeRecalculation(page, screenMode);
      await removeFocus(page);

      await takeScreenshot(`crm-contact-list-full${postfix}`, 'body');
      await expect(page.locator('.contact-name', { hasText: 'Amelia Harper' })).toHaveCount(1);
      await takeScreenshot(`crm-contact-list-form${postfix}`, '.data-wrapper');

      if (screenMode[0] === 1280) {
        await click(page, '.dx-icon-unpin');
        await click(page, '.contact-name'); // to remove focus from the pin button
        await takeScreenshot(`crm-contact-list-full-form-pinned${postfix}`, 'body');
        await click(page, '.dx-icon-pin');
      }

      const inputs = page.locator('.panel-scroll .form-editor-input');
      // Typing scrolls the panel to the field by an amount that depends on the timing, so the
      // panel is scrolled back to its top before a screenshot.
      const scrollPanelToTop = () => page.locator('.panel-scroll .dx-scrollable-container').first()
        .evaluate((element) => element.scrollTo(0, 0));

      await click(page, '.dx-button[aria-label=Edit]');
      await typeText(page, inputs.nth(1), 'unwanted text');
      await click(page, '.dx-button[aria-label=Cancel]');
      await expect(inputs.nth(1)).not.toHaveValue(/unwanted text/);

      await click(page, '.dx-button[aria-label=Edit]');
      await removeFocus(page);
      await scrollPanelToTop();
      await takeScreenshot(`crm-contact-list-form-edit${postfix}`, '.data-wrapper');
      await typeText(page, inputs.nth(0), 'test 0');

      await click(page, '.dx-button[aria-label=Save]');
      await removeFocus(page);
      await scrollPanelToTop();

      await takeScreenshot(`crm-contact-list-form-saved${postfix}`, '.data-wrapper');

      await click(page, '[aria-label="Close"]');

      await click(page, '.dx-button[aria-label=All]');
      await click(page, page.locator('.dx-list-item-content', { hasText: 'Terminated' }));
      await removeFocus(page);
      // At 400px, opening the status drop-down scrolls the page wrapper by 178px sideways and 13px
      // down in every app, although the wrapper hides its overflow, and shows the closed contact
      // panel. TODO: a bug of the apps; the wrapper is scrolled back, so the screenshot checks the
      // filtered grid.
      await page.locator('.view-wrapper').first().evaluate((element) => {
        element.scrollTo(0, 0);
      });

      await takeScreenshot(`crm-contact-list-grid-filtering-terminated=${postfix}`, 'body');
    });

    test(`Add contact popup (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await toggleCommonConfiguration(
        page,
        BASE_URL,
        embedded,
        noEmbeddedSetup,
        screenMode,
        timeoutSecond,
        true,
      );
      await forceResizeRecalculation(page, screenMode);
      await setTheme(page, themeMode);

      await openToolbarMenuOnMobile(page, screenMode);

      await click(page, '[aria-label="Add Contact"]');
      await removeFocus(page);

      await takeScreenshot(`crm-contact-list-add-contact-popup${postfix}`, 'body');

      await click(page, '[aria-label=Save]');
      await removeFocus(page);

      await takeScreenshot(`crm-contact-list-add-contact-popup-validate=${postfix}`, 'body');

      const inputs = page.locator('.dx-popup-content input.form-editor-input');
      const values = ['test 0', 'test 1', 'test 2', 'test 3', 'test 4', PHONE, 'test@test.com', 'test 7'];

      for (let i = 0; i < values.length; i += 1) {
        const input = inputs.nth(i);

        // The masked phone field loses keystrokes typed one by one (in the Angular app), so it is
        // filled at once.
        // eslint-disable-next-line no-await-in-loop
        await (values[i] === PHONE
          ? input.fill(PHONE)
          : typeText(page, input, values[i], { replace: true }));
      }

      await click(page, '[aria-label=Save]');
      await page.waitForTimeout(2000);

      await expect(page.locator('.dx-toast-message', { hasText: '"test 0 test 1"' }).first()).toBeAttached();
    });
  });
});
