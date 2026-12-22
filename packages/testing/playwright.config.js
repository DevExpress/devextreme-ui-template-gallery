import { existsSync } from 'fs';
import { createRequire } from 'module';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from '@playwright/test';
import { packages } from './config.js';

const testingDirectory = dirname(fileURLToPath(import.meta.url));

// The tests read the project and the theme from the `project` and `theme` environment variables.
// Workers load this file too, so the defaults reach them as well.
process.env.project = process.env.project || 'react';
process.env.theme = process.env.theme || 'fluent.light';

const currentPackage = packages.find((p) => p.name === process.env.project);

if (!currentPackage) {
  throw new Error(`Unknown project "${process.env.project}"`);
}

const baseURL = `http://localhost:${currentPackage.port}`;

const getAppDirectory = (pkgName) => {
  const buildDir = join(testingDirectory, '..', pkgName, 'build');
  const browserDir = join(buildDir, 'browser');

  if (pkgName === 'angular' && existsSync(join(browserDir, 'index.html'))) {
    return browserDir;
  }

  return buildDir;
};

const require = createRequire(import.meta.url);
const httpServerBin = join(dirname(require.resolve('http-server/package.json')), 'bin', 'http-server');

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './e2e',
  // One etalon serves all three frameworks: the name carries the page, the embedded mode, the theme
  // and the width, not the project.
  snapshotPathTemplate: '{testDir}/etalons/{arg}{ext}',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: isCI,
  // A test that fails once and passes on the retry is reported as flaky.
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI
    ? [['list'], ['html', { open: 'never', outputFolder: './playwright-report' }]]
    : [['list']],
  timeout: 120000,
  // On CI, a missing etalon is written and its test passes. The CI job uploads the new etalons and
  // fails in a separate step, so they have to be committed. Locally, a missing etalon fails the
  // comparison: a macOS or Windows render must not become an etalon.
  updateSnapshots: isCI ? 'missing' : 'none',
  expect: {
    timeout: 10000,
    // The etalons are rendered in the CI container, and one etalon serves all three apps, so a
    // screenshot has to match it exactly. The threshold is how far the color of a pixel can be
    // off before the pixel counts as different.
    toHaveScreenshot: { maxDiffPixels: 0, threshold: 0.2 },
  },
  use: {
    baseURL,
    locale: 'en-US',
    timezoneId: 'UTC',
    // The system Chrome locally, so nothing has to be downloaded; the bundled Chromium of the
    // Playwright container on CI, so the browser version is pinned with the Playwright version.
    channel: isCI ? undefined : 'chrome',
    headless: true,
    launchOptions: {
      // Keep Chrome quiet and stable in a container.
      args: [
        '--disable-dev-shm-usage',
        '--no-sandbox',
        '--allow-restricted-networking',
        '--disable-gpu',
        '--disable-permissions-api',
        '--disable-bluetooth',
        '--disable-features=WebBluetooth,WebUSB,WebSerial',
        '--disable-web-security',
        // Chrome renders text with subpixel anti-aliasing only in some layers, and which layer
        // the text is in differs between the apps (the header, for one), so it is turned off.
        '--disable-lcd-text',
      ],
    },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: `node "${httpServerBin}" "${getAppDirectory(currentPackage.name)}" -c-1 -s -p ${currentPackage.port}`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 30000,
  },
});
