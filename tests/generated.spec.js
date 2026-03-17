import { test, expect } from '@playwright/test';

test.describe('DemoQA Homepage Tests', () => {
  const BASE_URL = 'https://demoqa.com';

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('Page loads successfully and has correct title', async ({ page }) => {
    // Basic Scenario: Page loads successfully
    await expect(page).toHaveTitle(/ToolsQA/);
    // Also check for a prominent element to confirm content loaded
    await expect(page.locator('.home-banner')).toBeVisible();
  });

  test('No forms are present on the homepage', async ({ page }) => {
    // Basic Scenario: Forms exist (if any) - Forms Count: 0
    const forms = page.locator('form');
    await expect(forms).toHaveCount(0);
  });

  test('All specified interactive cards (links) are visible, enabled, and clickable', async ({ page }) => {
    // Basic Scenario: Links are clickable & Buttons are visible (interpreting cards as main interactive buttons/links)
    const linksData = [
      { name: 'Elements', expectedUrlPath: '/elements' },
      { name: 'Forms', expectedUrlPath: '/forms' },
      { name: 'Alerts, Frame & Windows', expectedUrlPath: '/alertsWindows' },
      { name: 'Widgets', expectedUrlPath: '/widgets' },
      { name: 'Interactions', expectedUrlPath: '/interaction' },
    ];

    for (const link of linksData) {
      const linkLocator = page.locator(`div.card:has-text("${link.name}")`);

      await test.step(`Verify and click "${link.name}" link`, async () => {
        // Assert visibility and enabled state
        await expect(linkLocator, `Link "${link.name}" should be visible`).toBeVisible();
        await expect(linkLocator, `Link "${link.name}" should be enabled`).toBeEnabled();

        // Click the link and verify navigation
        await Promise.all([
          page.waitForURL(`${BASE_URL}${link.expectedUrlPath}`),
          linkLocator.click(),
        ]);

        // Assert URL change
        await expect(page).toHaveURL(`${BASE_URL}${link.expectedUrlPath}`);
        // Assert a prominent element on the new page (e.g., the main header)
        await expect(page.locator('.main-header')).toHaveText(link.name);

        // Navigate back to the homepage for the next link
        await page.goBack();
        await page.waitForURL(BASE_URL); // Ensure we are back on the homepage
        await expect(page).toHaveURL(BASE_URL); // Double-check URL
      });
    }
  });
});