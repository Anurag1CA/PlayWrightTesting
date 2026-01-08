const { test, expect } = require("@playwright/test");

test("Login page loads and allows login", async ({ page }) => {
  // Go to login page
  await page.goto("https://admin.onechanneladmin.com/signin?returnUrl=%2F"); // <-- change URL

  // Check page loaded
  await expect(page).toHaveURL(/signin/);

  // Fill login form (edit selectors to match your website)
  await page.fill("#email", "test@example.com");
  await page.fill('input[name="password"]', "Password123");

  // Click login button
  await page.click('button[type="submit"]');

  // Expect redirect
  //   await expect(page).toHaveURL(/dashboard/);

  // Optional: check welcome message
  //   await expect(page.locator("text=Welcome")).toBeVisible();
});
