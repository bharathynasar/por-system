import { test, expect } from '@playwright/test';

test.describe('POR Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Login as employee
    await page.goto('/login');
    await page.fill('input[id="username"]', 'employee');
    await page.fill('input[id="password"]', 'employee123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');
  });

  test('should complete full POR workflow', async ({ page, context }) => {
    // Step 1: Create new POR
    await page.goto('/por/new');
    await expect(page).toHaveURL('/por/new');

    // Select company
    await page.selectOption('select[name="companyId"]', { index: 1 });
    await page.waitForTimeout(500); // Wait for dependent dropdowns to load

    // Select client
    await page.selectOption('select[name="clientId"]', { index: 1 });

    // Select product
    await page.selectOption('select[name="productId"]', { index: 1 });
    await page.waitForTimeout(500); // Wait for raw materials to load

    // Select raw material
    await page.selectOption('select[name="rawMaterialId"]', { index: 1 });

    // Fill quantity and UOM
    await page.fill('input[name="quantity"]', '100');
    await page.selectOption('select[name="uom"]', 'kg');

    // Add notes
    await page.fill('textarea[name="notes"]', 'Test POR created via E2E test');

    // Submit form
    await page.click('button[type="submit"]');

    // Should redirect to POR detail page
    await page.waitForURL(/\/por\/[a-z0-9]+/);
    const porUrl = page.url();
    const porId = porUrl.split('/').pop()!;

    // Verify POR details
    await expect(page.locator('text=Draft')).toBeVisible();
    await expect(page.locator('text=100')).toBeVisible();
    await expect(page.locator('text=kg')).toBeVisible();

    // Step 2: Submit POR
    await page.click('button:has-text("Submit for Approval")');
    await expect(page.locator('text=Submitted')).toBeVisible();

    // Step 3: Logout and login as approver
    await page.click('button:has-text("Logout")');
    await page.waitForURL('/login');

    await page.fill('input[id="username"]', 'approver');
    await page.fill('input[id="password"]', 'approver123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');

    // Step 4: Navigate to the POR and approve it
    await page.goto(`/por/${porId}`);
    await page.click('button:has-text("Approve")');
    await expect(page.locator('text=Approved')).toBeVisible();

    // Step 5: Logout and login as admin
    await page.click('button:has-text("Logout")');
    await page.waitForURL('/login');

    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForURL('/dashboard');

    // Step 6: Navigate to the POR and fulfill it
    await page.goto(`/por/${porId}`);
    await page.click('button:has-text("Fulfill")');
    await expect(page.locator('text=Fulfilled')).toBeVisible();

    // Verify audit trail
    await expect(page.locator('text=CREATED')).toBeVisible();
    await expect(page.locator('text=SUBMITTED')).toBeVisible();
    await expect(page.locator('text=APPROVED')).toBeVisible();
    await expect(page.locator('text=FULFILLED')).toBeVisible();
  });

  test('should allow adding comments', async ({ page }) => {
    // Navigate to any POR
    await page.goto('/por');
    await page.click('a[href^="/por/"]');

    // Add a comment
    const commentText = 'This is a test comment from E2E';
    await page.fill('textarea[placeholder*="comment"]', commentText);
    await page.click('button:has-text("Add Comment")');

    // Verify comment appears
    await expect(page.locator(`text=${commentText}`)).toBeVisible();
  });

  test('should enforce role-based permissions', async ({ page }) => {
    // Employee should not see approve/reject buttons
    await page.goto('/por');
    await page.click('a[href^="/por/"]');

    await expect(page.locator('button:has-text("Approve")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Reject")')).not.toBeVisible();
    await expect(page.locator('button:has-text("Fulfill")')).not.toBeVisible();

    // Logout and login as approver
    await page.click('button:has-text("Logout")');
    await page.fill('input[id="username"]', 'approver');
    await page.fill('input[id="password"]', 'approver123');
    await page.click('button[type="submit"]');

    // Approver should see approve/reject buttons for submitted PORs
    await page.goto('/por?status=Submitted');
    const submittedPORExists = await page.locator('a[href^="/por/"]').count();
    
    if (submittedPORExists > 0) {
      await page.click('a[href^="/por/"]');
      await expect(page.locator('button:has-text("Approve")')).toBeVisible();
      await expect(page.locator('button:has-text("Reject")')).toBeVisible();
    }
  });
});
