/* eslint-disable no-await-in-loop */
import { test, expect } from '@playwright/test';
import {
  click,
  typeText,
  forEachVariant,
  noEmbeddedSetup,
  toggleCommonConfiguration,
  forceResizeRecalculation,
  setTheme,
  removeFocus,
  createScreenshotChecker,
} from './helpers.js';
import { timeoutSecond } from '../config.js';

const BASE_URL = '/#/user-profile';

const OLD_PASSWORD = 'oldpassword';
const NEW_PASSWORD = 'newpassword';

test.describe('User Profile', () => {
  forEachVariant(({
    embedded, screenMode, themeMode, postfix, title,
  }) => {
    const openPage = async (page) => {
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
    };

    test(`User Profile (${title})`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await openPage(page);
      await removeFocus(page);

      await takeScreenshot(`user-profile${postfix}`, 'body');
      await click(page, '.change-password-button');
      await page.waitForTimeout(1000);
      await removeFocus(page);

      await takeScreenshot(`user-profile-change-password${postfix}`, 'body');

      const popupSelector = screenMode[0] === 400 ? '.dx-popup-fullscreen' : '.dx-popup-normal';
      const popup = page.locator(popupSelector).first();
      const popupButtons = popup.locator('.form-popup-buttons-container .dx-button');
      const formInputs = page.locator('.dx-popup-content .dx-texteditor-input[type="password"]');

      await typeText(page, formInputs.nth(0), OLD_PASSWORD);
      await typeText(page, formInputs.nth(1), NEW_PASSWORD);

      await takeScreenshot(`user-profile-change-password-old-new${postfix}`, popupSelector);

      await typeText(page, formInputs.nth(2), NEW_PASSWORD);

      await takeScreenshot(`user-profile-change-password-ready-to-save${postfix}`, popupSelector);

      await click(page, popupButtons.nth(1)); // Save button
      await expect(popup).toBeHidden();
      await click(page, '.change-password-button');

      await removeFocus(page);

      await takeScreenshot(`user-profile-change-password-after-save${postfix}`, popupSelector);

      await typeText(page, formInputs.nth(0), OLD_PASSWORD);
      await typeText(page, formInputs.nth(1), NEW_PASSWORD);
      await click(page, popupButtons.nth(0)); // Cancel button
      await expect(popup).toBeHidden();
      await click(page, '.change-password-button');
      await removeFocus(page);

      await takeScreenshot(`user-profile-change-password-after-cancel${postfix}`, popupSelector);
    });

    test(`User Profile (${title}) check inputs focuses in`, async ({ page }, testInfo) => {
      const takeScreenshot = createScreenshotChecker(page, testInfo);

      await openPage(page);

      // The TestCafe test started these checks with Promise.all, but its actions ran one by one.
      const inputs = page.locator('.form-container input.dx-texteditor-input:not(.dx-dropdowneditor-input-wrapper *)');
      const inputCount = await inputs.count();

      for (let i = 0; i < inputCount; i += 1) {
        const input = inputs.nth(i);
        const inputId = await input.getAttribute('id');
        const inputName = await input.getAttribute('name');

        await input.click();
        await page.keyboard.press('Backspace');
        await page.keyboard.press('1');
        await expect(input, `Focus lost on input name:${inputName}, id: ${inputId}`).toBeFocused();
      }

      const dropDowns = page.locator('.form-container .dx-dropdowneditor-input-wrapper.dx-selectbox-container');
      const dropDownCount = await dropDowns.count();

      // The popups of the select boxes opened before stay in the page, hidden.
      const openPopups = page.locator('.dx-selectbox-popup-wrapper .dx-overlay-content')
        .filter({ visible: true });
      const listItems = page.locator('.dx-popup-wrapper .dx-item.dx-list-item:not(.dx-list-item-selected)')
        .filter({ visible: true });

      for (let i = 0; i < dropDownCount; i += 1) {
        // A select box opened while the popup of the previous one is still closing gets its own
        // popup closed right away, so this waits for the previous popup to go first.
        await expect(openPopups).toHaveCount(0);
        // A popup that opens below the screen edge closes as soon as the page scrolls to its
        // items, so the field is brought to the middle of the screen before it is opened.
        await dropDowns.nth(i).evaluate((element) => element.scrollIntoView({ block: 'center' }));
        await dropDowns.nth(i).click();
        await page.waitForTimeout(100);
        await click(page, listItems);
      }
      await removeFocus(page);

      const localPostfix = 'block-after-actions-wtih-form';
      await takeScreenshot(`basic-${localPostfix}${postfix}`, '.basic-info-card .form-container');
      await takeScreenshot(`contacts-${localPostfix}${postfix}`, '.contacts-card .form-container');
      await takeScreenshot(`address-${localPostfix}${postfix}`, '.address-card .form-container');
    });
  });
});
