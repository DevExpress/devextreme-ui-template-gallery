import { expect } from '@playwright/test';
import { DateTime } from 'luxon';
import { fakeScreenSize, screenModes, themeModes } from '../config.js';

const FONTS_WAIT_TIMEOUT = 10000;

// The scheduler and the task list show data relative to the current date. The browser clock starts
// at this moment in every test, so the screenshots do not change from day to day. Time still flows
// from it.
const FIXED_NOW = new Date('2026-11-16T10:00:00Z');

// Screenshots are compared on CI only: the etalons are Linux renders, and a macOS or Windows
// browser draws text differently. Set COMPARE_SCREENSHOTS=1 to compare them anyway.
const compareScreenshots = !!process.env.CI || process.env.COMPARE_SCREENSHOTS === '1';

const toViewport = ([width, height]) => ({ width, height });

// The helpers act on the first element a selector matches.
const resolve = (page, target) => (typeof target === 'string' ? page.locator(target) : target).first();

export const click = (page, target, options) => resolve(page, target).click(options);

export const dblclick = (page, target, options) => resolve(page, target).dblclick(options);

// Clicks the input, puts the caret at the end of its text, or selects the text to replace it, and
// types key by key.
export async function typeText(page, target, text, { replace = false } = {}) {
  const input = resolve(page, target);

  await input.click();
  if (replace) {
    await input.selectText();
  } else {
    await input.press('End');
  }
  await input.pressSequentially(text);
}

// Waits for the icon font and a text font of any theme (Roboto in Material, Inter in Fluent) to be
// loaded, and goes on after ten seconds even if they are not.
async function waitForFonts(page) {
  try {
    await expect.poll(() => page.evaluate(async () => {
      await document.fonts.ready;
      const families = [...document.fonts]
        .filter((font) => font.status === 'loaded')
        .map((font) => font.family.toLowerCase());

      return families.some((family) => family.includes('dxicons'))
        && families.some((family) => !family.includes('dxicons'));
    }), { timeout: FONTS_WAIT_TIMEOUT }).toBe(true);
  } catch {
    const loaded = await page.evaluate(() => [...document.fonts]
      .filter((font) => font.status === 'loaded')
      .map((font) => font.family));
    // eslint-disable-next-line no-console
    console.log('Fonts are not loaded. Loaded:', loaded);
  }
}

// The page gets the resize event on its next frame. Waiting for it after each size keeps the
// browser from merging both sizes into one event, which the widgets would ignore, and lets the
// layout settle before a screenshot.
const waitForFrames = (page) => page.evaluate(() => new Promise((done) => {
  requestAnimationFrame(() => requestAnimationFrame(done));
}));

export async function forceResizeRecalculation(page, screenMode) {
  await page.setViewportSize(toViewport(fakeScreenSize));
  await waitForFrames(page);
  await page.setViewportSize(toViewport(screenMode));
  await waitForFrames(page);
}

async function toggleEmbeddedClass(page, embedded) {
  if (!embedded) return;
  await page.evaluate(() => document.body.classList.add('embedded'));
}

const getPostfix = (embedded, screenMode, themeMode) => {
  let { theme } = process.env;
  theme = !themeMode ? theme : theme.replace(/\.(light|dark)$/, `.${themeMode}`);

  return `-embed=${embedded}-${theme}-${screenMode[0]}`;
};

// Every page is tested embedded and standalone, in both widths and both theme modes; the embedded
// page in the light mode only.
export const forEachVariant = (callback) => {
  [false, true].forEach((embedded) => {
    screenModes.forEach((screenMode) => {
      themeModes.forEach((themeMode) => {
        if (embedded && themeMode === 'dark') {
          return;
        }

        callback({
          embedded,
          screenMode,
          themeMode,
          postfix: getPostfix(embedded, screenMode, themeMode),
          title: `${process.env.project}, embed=${embedded}, ${screenMode[0]}, ${themeMode}`,
        });
      });
    });
  });
};

// In the narrow screen, the toolbar of a page hides its items in a menu.
export async function openToolbarMenuOnMobile(page, screenMode, selector = '.view-wrapper .dx-icon-overflow') {
  if (screenMode[0] === 400) {
    await click(page, selector);
  }
}

export const noEmbeddedSetup = async () => {};

export async function setTheme(page, theme) {
  const currentTheme = await page.evaluate(() => localStorage.getItem('app-theme') || 'light');

  if (currentTheme !== theme) {
    await click(page, '.theme-button');
    await click(page, '.header-title'); // for remove focus from theme-button
    await page.waitForTimeout(1000);
  }
}

// Clicks the top left corner of the page to remove focus and the scrollbar, then lets the page
// settle.
export async function removeFocus(page, timeout = 2000) {
  await page.locator('body').click({ position: { x: 0, y: 0 } });
  if (timeout) {
    await page.waitForTimeout(timeout);
  }
}

export const toggleCommonConfiguration = async (
  page,
  url,
  embedded,
  setEmbedded,
  screenMode,
  timeout,
  isDoubleResize,
) => {
  await page.clock.install({ time: FIXED_NOW });
  await page.setViewportSize(toViewport(screenMode));
  await page.goto(url);
  await waitForFonts(page);
  await toggleEmbeddedClass(page, embedded);
  if (embedded && isDoubleResize) {
    await forceResizeRecalculation(page, screenMode);
  }
  await setEmbedded(page, embedded, screenMode);

  const licenseCloseButton = page.locator('dx-license div:last-child');

  if (await licenseCloseButton.count() > 0) {
    await licenseCloseButton.first().click();
  }

  await page.waitForTimeout(timeout);
};

// The Monday of the week of FIXED_NOW, as the scheduler calendar writes it in data-value.
export const compileDateValue = () => DateTime.fromJSDate(FIXED_NOW, { zone: 'utc' })
  .set({ weekday: 1 })
  .toFormat('yyyy/MM/dd');

// A mismatch does not stop the test, which takes every screenshot and fails at its end with each
// mismatch listed. The 'body' selector shoots the viewport, not the whole page. Without the
// comparison, the screenshot is saved to the test's output folder and attached to the report.
export const createScreenshotChecker = (page, testInfo) => async (name, selector = 'body') => {
  const fileName = `${name}.png`;
  const target = selector === 'body' ? page : resolve(page, selector);

  if (compareScreenshots) {
    // An array keeps the name as is: a string name gets '=' and '.' replaced.
    await expect.soft(target).toHaveScreenshot([fileName]);
  } else {
    const path = testInfo.outputPath(fileName);

    // As toHaveScreenshot does, so the screenshot shows what the comparison would get.
    await target.screenshot({ path, animations: 'disabled' });
    await testInfo.attach(fileName, { path, contentType: 'image/png' });
  }
};
