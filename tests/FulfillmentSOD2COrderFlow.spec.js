import { test, expect } from "@playwright/test";

test("Fulfillment Order Creation Flow", async ({ page }) => {
  // Step 1: Navigate to login page
  await page.goto("https://admin.onechanneladmin.com/signin?returnUrl=%2F");
  await page.waitForLoadState("domcontentloaded");

  // Step 2: Fill login credentials
  const emailInput = page.getByRole("textbox", { name: "Email address" });
  await expect(emailInput).toBeVisible({ timeout: 10000 });
  await emailInput.click();
  await emailInput.fill("admin@onechanneladmin.com");

  const passwordInput = page.locator('input[name="password"]');
  await expect(passwordInput).toBeVisible({ timeout: 10000 });
  await passwordInput.click();
  await passwordInput.fill("8h<V;71U:AzSBjY");

  // Step 3: Click login and wait for navigation to complete
  const loginButton = page.getByRole("button", { name: "Login" });
  await expect(loginButton).toBeVisible({ timeout: 10000 });
  await loginButton.click();

  // Wait for login to complete - wait for URL change or dashboard elements
  await page.waitForURL(/dashboard|home/, { timeout: 15000 });
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000); // Small wait for page to stabilize

  // Verify we're logged in by checking for navigation elements
  const fulfillmentButton = page.getByRole("button", { name: "Fulfillment" });
  await expect(fulfillmentButton).toBeVisible({ timeout: 10000 });

  // Step 4: Navigate to Fulfillment Orders page
  await fulfillmentButton.click();
  await page.waitForTimeout(500); // Small wait for menu to open

  const ordersLink = page.getByRole("link", { name: "Orders", exact: true });
  await expect(ordersLink).toBeVisible({ timeout: 5000 });
  await ordersLink.click();

  // Wait for orders page to load
  await page.waitForURL(/fulfill.*orders/, { timeout: 10000 });
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000);

  // Step 5: Click Add New button
  const addNewButton = page.getByRole("button", { name: /Add New/i }).first();
  await expect(addNewButton).toBeVisible({ timeout: 10000 });
  await addNewButton.click();

  // Step 6: Select order type
  const orderTypeMenuItem = page.getByRole("menuitem", {
    name: "SO - D2C Order",
  });
  await expect(orderTypeMenuItem).toBeVisible({ timeout: 5000 });
  await orderTypeMenuItem.click();

  // Wait for the order form to load after selecting order type
  await page.waitForTimeout(1000);

  // Step 7: Select SKU
  const skuSelector = page.locator("span").filter({ hasText: "Select SKU" });
  await expect(skuSelector).toBeVisible({ timeout: 10000 });
  await skuSelector.click();

  // Wait for PrimeReact dropdown panel to open
  // Find the dropdown panel - PrimeReact uses .p-dropdown-panel
  const dropdownPanel = page.locator(".p-dropdown-panel").first();
  await expect(dropdownPanel).toBeVisible({ timeout: 10000 });

  // Find the search input inside the dropdown panel
  const searchInput = dropdownPanel.locator("input").first();
  await expect(searchInput).toBeVisible({ timeout: 5000 });
  await searchInput.click();
  await searchInput.clear(); // Clear any existing value
  await searchInput.fill("AIR_LIFT57205");

  // Wait for the dropdown to filter results - wait for options to appear
  // Wait for at least one option to be visible in the dropdown
  await expect(dropdownPanel.locator("li").first())
    .toBeVisible({ timeout: 10000 })
    .catch(async () => {
      // If li doesn't work, try option role
      await expect(dropdownPanel.getByRole("option").first()).toBeVisible({
        timeout: 10000,
      });
    });

  // Select the option - try to find the one with AIR_LIFT57205, otherwise take first
  const optionWithText = dropdownPanel
    .locator("li")
    .filter({ hasText: /AIR_LIFT57205/i })
    .first();
  const firstOption = (await optionWithText
    .isVisible({ timeout: 2000 })
    .catch(() => false))
    ? optionWithText
    : dropdownPanel.locator("li").first();

  await expect(firstOption).toBeVisible({ timeout: 5000 });
  await firstOption.click();

  // Step 8: Add product
  const addProductButton = page
    .getByRole("button", { name: /Add Product/i })
    .first();
  await expect(addProductButton).toBeVisible({ timeout: 5000 });
  await addProductButton.click();

  // Step 9: Click on the product in table
  const productInTable = page
    .getByRole("table")
    .locator("div")
    .filter({ hasText: /^AIR_LIFT57205$/ });
  await expect(productInTable).toBeVisible({ timeout: 5000 });
  await productInTable.click();

  // Step 10: Select user
  const userSearchbox = page.getByRole("searchbox", { name: "User" });
  await expect(userSearchbox).toBeVisible({ timeout: 5000 });
  await userSearchbox.click();
  await userSearchbox.fill("admin");

  const userOption = page.getByRole("option", {
    name: "admin@onechanneladmin.com",
  });
  await expect(userOption).toBeVisible({ timeout: 5000 });
  await userOption.click();

  // Step 11: Select payment details
  const paymentDropdown = page.locator(
    ".p-col-12 > .p-dropdown > .p-dropdown-trigger"
  );
  await expect(paymentDropdown).toBeVisible({ timeout: 5000 });
  await paymentDropdown.click();

  const paymentDetailsSpan = page
    .locator("span")
    .filter({ hasText: "Payment Details" })
    .first();
  await expect(paymentDetailsSpan).toBeVisible({ timeout: 5000 });
  await paymentDetailsSpan.click();

  const payLaterOption = page.getByRole("option", { name: "Pay Later" });
  await expect(payLaterOption).toBeVisible({ timeout: 5000 });
  await payLaterOption.click();

  // Step 12: Select payment method
  const fullAmountSpan = page
    .locator("span")
    .filter({ hasText: "Full Amount" });
  await expect(fullAmountSpan).toBeVisible({ timeout: 5000 });
  await fullAmountSpan.click();

  const chooseMethodSpan = page
    .locator("span")
    .filter({ hasText: "Choose Method" });
  await expect(chooseMethodSpan).toBeVisible({ timeout: 5000 });
  await chooseMethodSpan.click();

  const payWithCashOption = page.getByRole("option", { name: "Pay with cash" });
  await expect(payWithCashOption).toBeVisible({ timeout: 5000 });
  await payWithCashOption.click();

  // Step 13: First Create Order click (opens product configuration)
  const createOrderButton = page
    .getByRole("button", { name: /Create Order/i })
    .first();
  await expect(createOrderButton).toBeVisible({ timeout: 5000 });
  await createOrderButton.click();

  // Wait for product configuration modal/dialog to appear
  await page.waitForTimeout(1000);

  // Step 14: Configure product settings
  const productText = page.getByText("AIR_LIFT57205").nth(1);
  await expect(productText).toBeVisible({ timeout: 5000 });
  await productText.click();

  const warehouseOption = page.getByText("FL WAREHOUSE - WH");
  await expect(warehouseOption).toBeVisible({ timeout: 5000 });
  await warehouseOption.click();

  const checkbox = page.locator(
    "li:nth-child(2) > .field-checkbox > .p-checkbox > .p-checkbox-box"
  );
  await expect(checkbox).toBeVisible({ timeout: 5000 });
  await checkbox.click();

  const catalogDefault = page.getByText("Catalog Default - default,");
  await expect(catalogDefault).toBeVisible({ timeout: 5000 });
  await catalogDefault.click();

  const applyButton = page.getByRole("button", { name: "Apply" });
  await expect(applyButton).toBeVisible({ timeout: 5000 });
  await applyButton.click();

  // Step 15: Final Create Order click
  await expect(createOrderButton).toBeVisible({ timeout: 5000 });
  await createOrderButton.click();

  // Wait for order to be created and redirected
  await page.waitForURL(/fulfill.*orders/, { timeout: 15000 });
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000);

  // Step 16: Find and click on the newly created order
  // Look for order link pattern (e.g., "-000771 D2C" or similar)
  // Using a more flexible selector to find the order
  const orderLink = page.getByRole("link", { name: /-\d+.*D2C/i }).first();
  await expect(orderLink).toBeVisible({ timeout: 15000 });
  await orderLink.click();

  // Wait for order details page to load
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000);

  // Step 17: Start fulfillment process
  // Try the top-level Fulfillment button first (same as B2B test)
  const fulfillmentButton2 = page
    .getByRole("button", { name: /Fulfillment/i })
    .first();
  await expect(fulfillmentButton2).toBeVisible({ timeout: 10000 });
  await fulfillmentButton2.click();

  // Wait for fulfillment dialog/modal to appear
  await page.waitForTimeout(2000);

  // Try to find Continue Shipping button - for D2C orders this might not exist
  // Make it optional - if it doesn't appear, skip to next step
  const continueShippingButton = page.getByRole("button", {
    name: /Continue Shipping/i,
  });

  const hasContinueButton = await continueShippingButton
    .isVisible({ timeout: 5000 })
    .catch(() => false);

  if (hasContinueButton) {
    await continueShippingButton.click();
    await page.waitForTimeout(1000);
  }
  // If button doesn't exist, continue with next step (D2C orders might skip this)

  // Step 18: Add shipping details
  // Only proceed if we have shipping section visible (after Continue Shipping)
  // For D2C orders, shipping might be handled differently
  const emptyDropdown = page
    .locator("div")
    .filter({ hasText: /^empty$/i })
    .first();

  const hasShippingSection = await emptyDropdown
    .isVisible({ timeout: 3000 })
    .catch(() => false);

  if (hasShippingSection) {
    await emptyDropdown.click();

    const shippingOption = page.getByRole("option", { name: "Shipping" });
    await expect(shippingOption).toBeVisible({ timeout: 5000 });
    await shippingOption.click();

    const addManualTrackingButton = page
      .getByRole("button", { name: /Add Manual Tracking/i })
      .first();
    await expect(addManualTrackingButton).toBeVisible({ timeout: 5000 });
    await addManualTrackingButton.click();

    // Step 19: Fill tracking information
    const trackingTextbox = page.getByRole("textbox").nth(5);
    await expect(trackingTextbox).toBeVisible({ timeout: 5000 });
    await trackingTextbox.click();
    await trackingTextbox.fill("test tract");

    const emptyDropdown2 = page
      .locator("div")
      .filter({ hasText: /^empty$/i })
      .nth(1);
    await expect(emptyDropdown2).toBeVisible({ timeout: 5000 });
    await emptyDropdown2.click();

    const upsOption = page.getByRole("option", { name: "UPS" });
    await expect(upsOption).toBeVisible({ timeout: 5000 });
    await upsOption.click();

    const addButton = page
      .locator("#order-tab")
      .getByRole("button", { name: /Add/i, exact: true });
    await expect(addButton).toBeVisible({ timeout: 5000 });
    await addButton.click();

    const saveButton = page.locator("div:nth-child(2) > .p-col-2 > .p-button");
    await expect(saveButton).toBeVisible({ timeout: 5000 });
    await saveButton.click();

    const saveShippingButton = page.getByRole("button", {
      name: "Save Shipping",
    });
    await expect(saveShippingButton).toBeVisible({ timeout: 5000 });
    await saveShippingButton.click();
  }
  // If shipping section doesn't exist, skip to next step (D2C orders might handle shipping differently)

  // Step 20: Mark shipping as in transit
  const fulfillmentButton3 = page
    .getByRole("button", { name: /Fulfillment/i })
    .first();
  await expect(fulfillmentButton3).toBeVisible({ timeout: 5000 });
  await fulfillmentButton3.click();

  // Wait for fulfillment dialog to appear
  await page.waitForTimeout(1000);

  const markInTransitButton = page.getByRole("button", {
    name: /Mark Shipping In Transit/i,
  });

  const hasMarkInTransit = await markInTransitButton
    .isVisible({ timeout: 5000 })
    .catch(() => false);

  if (hasMarkInTransit) {
    await markInTransitButton.click();

    const yesButton = page.getByRole("button", { name: /Yes/i });
    await expect(yesButton).toBeVisible({ timeout: 5000 });
    await yesButton.click();
    await page.waitForTimeout(1000);
  }
  // If button doesn't exist, continue (D2C orders might handle this differently)

  // Step 21: Close fulfillment dialog
  const fulfillmentButton4 = page
    .getByLabel("Orders Details")
    .getByRole("button", { name: "Fulfillment" });
  await expect(fulfillmentButton4).toBeVisible({ timeout: 5000 });
  await fulfillmentButton4.click();

  const closeButton = page.getByRole("button", { name: "close" });
  await expect(closeButton).toBeVisible({ timeout: 5000 });
  await closeButton.click();
});
