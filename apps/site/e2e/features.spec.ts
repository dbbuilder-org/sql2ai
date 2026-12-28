import { test, expect } from '@playwright/test';

test.describe('Features Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/features');
  });

  test('should display the features hero', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('main').getByText('8 Integrated Modules').first()).toBeVisible();
    await expect(page.locator('main').getByText('Complete Database').first()).toBeVisible();
  });

  test('should display module navigation chips', async ({ page }) => {
    const moduleNames = ['Monitor', 'Orchestrate', 'Optimize', 'Migrate', 'Version', 'Writer', 'Comply'];

    for (const name of moduleNames) {
      await expect(page.getByRole('link', { name }).first()).toBeVisible();
    }
  });

  test('should display module cards', async ({ page }) => {
    // Check for some module cards
    await expect(page.locator('main').getByText('SQL Monitor').first()).toBeVisible();
    await expect(page.locator('main').getByText('SQL Orchestrate').first()).toBeVisible();
    await expect(page.locator('main').getByText('SQL Optimize').first()).toBeVisible();
  });

  test('should navigate to individual module page', async ({ page }) => {
    await page.getByRole('link', { name: /SQL Monitor/i }).first().click();
    await expect(page).toHaveURL(/.*features\/monitor/);
  });

  test('should display database-first philosophy section', async ({ page }) => {
    await expect(page.locator('main').getByText('Database-First Philosophy').first()).toBeVisible();
    await expect(page.locator('main').getByText('Traditional Approach').first()).toBeVisible();
    await expect(page.locator('main').getByText('SQL2.AI Approach').first()).toBeVisible();
  });

  test('should display integration section', async ({ page }) => {
    await expect(page.locator('main').getByText('Works With Your Stack').first()).toBeVisible();
    await expect(page.locator('main').getByText('Databases').first()).toBeVisible();
    await expect(page.locator('main').getByText('IDEs').first()).toBeVisible();
  });

  test('should display compliance badges', async ({ page }) => {
    await expect(page.locator('main').getByText('Enterprise Compliance Ready').first()).toBeVisible();
    await expect(page.locator('main').getByText('SOC 2').first()).toBeVisible();
    await expect(page.locator('main').getByText('HIPAA').first()).toBeVisible();
    await expect(page.locator('main').getByText('PCI-DSS').first()).toBeVisible();
  });

  test('should have CTA section', async ({ page }) => {
    await expect(page.locator('main').getByText('Ready to Transform Your Database Workflow?').first()).toBeVisible();
  });
});

test.describe('Individual Feature Pages', () => {
  const modulePages = [
    { path: '/features/monitor', title: 'SQL Monitor' },
    { path: '/features/orchestrate', title: 'SQL Orchestrate' },
    { path: '/features/optimize', title: 'SQL Optimize' },
    { path: '/features/migrate', title: 'SQL Migrate' },
    { path: '/features/version', title: 'SQL Version' },
    { path: '/features/code', title: 'SQL Code' },
    { path: '/features/writer', title: 'SQL Writer' },
    { path: '/features/comply', title: 'SQL Comply' },
  ];

  for (const modulePage of modulePages) {
    test(`should load ${modulePage.title} page`, async ({ page }) => {
      await page.goto(modulePage.path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }
});
