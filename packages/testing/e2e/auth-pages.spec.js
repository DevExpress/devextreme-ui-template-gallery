import { test } from '@playwright/test';
import {
  click,
  forEachVariant,
  noEmbeddedSetup,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  removeFocus,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const { project } = process.env;
const BASE_URL = '/#/sign-in-form';
const LOGGED_OUT_URL = `/#${project === 'angular' ? '/auth' : ''}/sign-in`;

test.describe('Auth pages', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    test(`Auth pages (${title})`, async ({ page }, testInfo) => {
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
      await removeFocus(page);

      await takeScreenshot(`auth-login-prompt${postfix}`, 'body');

      await click(page, page.locator('a', { hasText: 'Forgot password?' }));
      await removeFocus(page);

      await takeScreenshot(`auth-reset-password-prompt${postfix}`, 'body');

      await click(page, page.locator('a', { hasText: 'Sign In' }));
      await removeFocus(page);

      await click(page, '.dx-button[aria-label="Register"]');
      await removeFocus(page);

      await takeScreenshot(`auth-create-account-prompt${postfix}`, 'body');

      await page.goto(LOGGED_OUT_URL);
      await page.waitForTimeout(1000);

      await takeScreenshot(`auth-login-standalone-prompt${postfix}`, 'body');
    });
  });
});
