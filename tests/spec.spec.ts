import { test, expect, Page } from '@playwright/test';

async function login(page: Page, username: string, password: string) {
  await page.locator('#user-name').fill(username);
  await page.locator('#password').fill(password);
  await page.locator('#login-button').click();
}

test.describe('Sauce Demo', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://saucedemo.com');
  });

  test('TC1 - Login page UI', async ({ page }) => {
    await expect(page.locator('.login_logo')).toHaveText('Swag Labs');
    await expect(page.locator('#user-name')).toHaveAttribute('placeholder', 'Username');
    await expect(page.locator('#password')).toHaveAttribute('placeholder', 'Password');
    await expect(page.locator('#login-button')).toBeVisible();
  });

  test('TC2 - Login with valid credentials standard_user', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await expect(page).toHaveURL(/\/inventory.html/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('TC3 - Login with invalid credentials', async ({ page }) => {
    await login(page, 'standard_user', 'invalid_password');
    await expect(page.locator('[data-test="error"]')).toBeVisible();
    await expect(page.locator('[data-test="error"]')).toHaveText('Epic sadface: Username and password do not match any user in this service');
  });

  test('TC4 - Logout Function', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('#react-burger-menu-btn').click();
    await page.locator('#logout_sidebar_link').click();
    await expect(page).toHaveURL('https://www.saucedemo.com/');
  });

  test('TC5 - Homepage UI after login', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await expect(page.locator('.app_logo')).toHaveText('Swag Labs');
    await expect(page.locator('.shopping_cart_link')).toBeVisible();
    await expect(page.locator('.inventory_list')).toBeVisible();
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('TC6 - Sort products by Price (low to high)', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('.product_sort_container').selectOption('Price (low to high)');
    await expect(page.locator('.inventory_item').first()).toContainText('Sauce Labs Onesie');
    
    const firstPrice = await page.locator('.inventory_item_price').nth(0).textContent();
    const secondPrice = await page.locator('.inventory_item_price').nth(1).textContent();
    if (firstPrice !== null && secondPrice !== null) {
    const price1 = parseFloat(firstPrice.replace('$', ''));
    const price2 = parseFloat(secondPrice.replace('$', ''));
    expect(price1).toBeLessThan(price2);
  } else {
    throw new Error("Could not retrieve both prices for comparison.");
  }
  });

  test('TC7 - Sort products by Name (Z to A)', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('.product_sort_container').selectOption('Name (Z to A)');
    await expect(page.locator('.inventory_item').first()).toContainText('T-Shirt (Red)');
  });

  test('TC8 - Add to cart function', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('.inventory_item').first().locator('button:has-text("Add to cart")').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.locator('.inventory_item').nth(1).locator('button:has-text("Add to cart")').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
  });

  test('TC9 - Remove from cart function', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('.inventory_item').first().locator('button:has-text("Add to cart")').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
    await page.locator('.inventory_item').nth(1).locator('button:has-text("Add to cart")').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('2');
    await page.locator('.inventory_item').first().locator('button:has-text("Remove")').click();
    await expect(page.locator('.shopping_cart_badge')).toHaveText('1');
  });

  test('TC10 - Checkout process', async ({ page }) => {
    await login(page, 'standard_user', 'secret_sauce');
    await page.locator('.inventory_item').first().locator('button:has-text("Add to cart")').click();
    await page.locator('.shopping_cart_link').click();
    await page.locator('#checkout').click();
    await page.locator('#first-name').fill('Handi');
    await page.locator('#last-name').fill('Wijaya');
    await page.locator('#postal-code').fill('12345');
    await page.locator('#continue').click();
    await expect(page.locator('.summary_info')).toBeVisible();
    await page.locator('#finish').click();
    await expect(page.locator('.complete-header')).toHaveText('Thank you for your order!');
  });
});