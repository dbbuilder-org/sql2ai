import { test, expect } from '@playwright/test';

test.describe('Pricing Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/pricing');
  });

  test('should display pricing header', async ({ page }) => {
    await expect(page.locator('main').getByText('Simple,').first()).toBeVisible();
    await expect(page.locator('main').getByText('Transparent').first()).toBeVisible();
    await expect(page.locator('main').getByText('Pricing').first()).toBeVisible();
  });

  test('should display all pricing tiers', async ({ page }) => {
    // Free tier
    await expect(page.locator('main').getByText('$0').first()).toBeVisible();
    await expect(page.locator('main').getByRole('heading', { name: 'Free', exact: true })).toBeVisible();

    // Professional tier
    await expect(page.locator('main').getByText('$29').first()).toBeVisible();
    await expect(page.locator('main').getByRole('heading', { name: 'Professional', exact: true })).toBeVisible();

    // Team tier
    await expect(page.locator('main').getByText('$99').first()).toBeVisible();
    await expect(page.locator('main').getByRole('heading', { name: 'Team', exact: true })).toBeVisible();
  });

  test('should highlight most popular plan', async ({ page }) => {
    await expect(page.locator('main').getByText('Most Popular').first()).toBeVisible();
  });

  test('should display features for each tier', async ({ page }) => {
    // Free tier features
    await expect(page.locator('main').getByText('1 database connection').first()).toBeVisible();
    await expect(page.locator('main').getByText('Community support').first()).toBeVisible();

    // Professional tier features
    await expect(page.locator('main').getByText('5 database connections').first()).toBeVisible();
    await expect(page.locator('main').getByText('Unlimited query optimizations').first()).toBeVisible();

    // Team tier features
    await expect(page.locator('main').getByText('Team collaboration').first()).toBeVisible();
    await expect(page.locator('main').getByText('SSO authentication').first()).toBeVisible();
  });

  test('should have CTA buttons for each tier', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Get Started Free/i }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Start Free Trial/i }).first()).toBeVisible();
  });

  test('should display enterprise CTA', async ({ page }) => {
    await expect(page.locator('main').getByText('Need Enterprise Features?').first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Contact Sales/i }).first()).toBeVisible();
  });
});

test.describe('Pricing Page - Interactions', () => {
  test('should navigate to signup from free tier', async ({ page }) => {
    await page.goto('/pricing');
    await page.getByRole('link', { name: /Get Started Free/i }).click();
    await expect(page).toHaveURL(/.*signup/);
  });

  test('should navigate to signup with plan for pro tier', async ({ page }) => {
    await page.goto('/pricing');
    const proButton = page.getByRole('link', { name: /Start Free Trial/i }).first();
    await proButton.click();
    await expect(page).toHaveURL(/.*signup.*plan=pro/);
  });
});
