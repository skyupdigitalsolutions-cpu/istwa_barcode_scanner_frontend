import { expect, test } from '@playwright/test';

const { E2E_LOGIN, E2E_PASSWORD } = process.env;

const noSidewaysScroll = async (page) => {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra).toBeLessThanOrEqual(0);
};

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { window.printed = (window.printed ?? 0) + 1; }; });
  await page.goto('/login');
  await page.getByLabel('Email or mobile number').fill(E2E_LOGIN);
  await page.getByLabel('Password', { exact: true }).fill(E2E_PASSWORD);
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page.getByRole('heading', { name: 'Sarees' })).toBeVisible();
});

test('settings, saree, label, bill, cancel', async ({ page }, info) => {
  const name = `Silk ${info.project.name} ${Date.now()}`;

  await page.goto('/settings');
  await page.getByLabel(/Shop name/).fill('ISTWA Saree');
  await page.getByLabel(/^Address/).fill('1 Main Road, Pune');
  await page.getByLabel(/GSTIN/).fill('27AAPFU0939F1ZV');
  await page.getByLabel(/^State/).selectOption('29');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByText('State does not match the GSTIN')).toBeVisible();
  await page.getByLabel(/^State/).selectOption('27');
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.getByText('Settings saved')).toBeVisible();
  await noSidewaysScroll(page);

  await page.goto('/sarees/new');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saree name is required')).toBeVisible();
  await expect(page.getByLabel(/Saree name/)).toBeFocused();
  await page.getByLabel(/Saree name/).fill(name);
  await page.getByLabel(/Selling price/).fill('2500');
  await page.getByLabel('MRP').fill('2000');
  await page.getByLabel(/HSN/).fill('5007');
  await page.getByLabel(/GST rate/).selectOption('500');
  await page.getByRole('button', { name: 'Save and print label' }).click();
  await expect(page.getByText('Selling price cannot be above MRP')).toBeVisible();
  await page.getByLabel('MRP').fill('3000');
  await page.getByRole('button', { name: 'Save and print label' }).click();

  await expect(page.getByRole('heading', { name: 'Print labels' })).toBeVisible();
  await page.getByLabel(`Labels for ${name}`, { exact: true }).fill('3');
  await page.getByRole('button', { name: /^Print \d labels?$/ }).click();
  await page.getByRole('button', { name: 'Print 3 labels' }).click();
  await expect(page.getByText('3 labels sent to the print window')).toBeVisible();
  await noSidewaysScroll(page);
  const barcode = await page.locator('article p').filter({ hasText: /^\d{10}$/ }).first().textContent();

  await page.goto('/bill');
  const box = page.getByLabel('Barcode', { exact: true });
  for (let i = 0; i < 3; i += 1) {
    await box.fill(barcode);
    await box.press('Enter');
  }
  await expect(page.getByLabel(`Quantity of ${name}`, { exact: true })).toHaveValue('3');
  await box.fill('1999999999');
  await box.press('Enter');
  await expect(page.getByText(/Barcode 1999999999 was not found/)).toBeVisible();
  await page.getByRole('button', { name: 'Close message' }).first().click();

  await page.getByLabel('Discount').fill('5000');
  await page.getByRole('button', { name: 'Generate invoice' }).last().click();
  await expect(page.getByText('Highest discount: ₹750.00')).toBeVisible();
  await page.getByLabel('Discount').fill('100.50');
  await page.reload();
  await expect(page.getByLabel(`Quantity of ${name}`, { exact: true })).toHaveValue('3');
  await noSidewaysScroll(page);
  await page.locator('button:visible', { hasText: 'Generate invoice' }).click();

  await expect(page.getByText(/Invoice IST\/.* generated/)).toBeVisible();
  await expect(page.getByText('Tax Invoice').locator('visible=true')).toBeVisible();
  await expect(page.getByText('Rupees Seven Thousand Four Hundred Only').locator('visible=true')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.printed)).toBe(1);
  await noSidewaysScroll(page);

  await page.getByRole('button', { name: 'Cancel invoice' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel invoice' }).click();
  await expect(page.getByText(/Enter a reason/)).toBeVisible();
  await page.getByLabel(/Reason/).fill('Wrong saree');
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel invoice' }).click();
  await expect(page.getByText('CANCELLED: Wrong saree').locator('visible=true')).toBeVisible();
});

test('going offline keeps the bill and explains the problem', async ({ page, context }) => {
  await page.goto('/bill');
  await expect(page.getByLabel('Barcode', { exact: true })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await expect(page.getByText(/You are offline. What you typed is kept/)).toBeVisible();
  await page.getByLabel('Barcode', { exact: true }).fill('1000000001');
  await page.getByLabel('Barcode', { exact: true }).press('Enter');
  await expect(page.getByText('You are offline. Connect to the internet and try again.')).toBeVisible();
  await page.getByRole('link', { name: 'Invoices' }).locator('visible=true').click();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(/What you typed is kept/)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Try again' })).toBeHidden();
});
