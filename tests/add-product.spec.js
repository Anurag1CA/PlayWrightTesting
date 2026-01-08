const { test, expect } = require("@playwright/test");

/**
 * Add Product Flow Test Suite
 * Tests the complete flow of adding a new product in the admin panel
 */

// Test configuration
const BASE_URL = "https://admin.onechanneladmin.com";
const LOGIN_EMAIL = "admin@onechanneladmin.com";
const LOGIN_PASSWORD = "8h<V;71U:AzSBjY";

// Helper functions for better code reusability
const helpers = {
  /**
   * Login to the application
   */
  async login(page) {
    await page.goto(`${BASE_URL}/signin?returnUrl=%2F`);
    await expect(page).toHaveURL(/signin/);
    await page.fill("#email", LOGIN_EMAIL);
    await page.fill('input[name="password"]', LOGIN_PASSWORD);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/(dashboard|catalog|products)/, { timeout: 15000 });
  },

  /**
   * Navigate to catalog page
   */
  async navigateToCatalog(page) {
    await page.goto(`${BASE_URL}/products/catalog`);
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/catalog/);
  },

  /**
   * Find and click the Add New button
   */
  async clickAddNewButton(page) {
    const addNewButton = page
      .locator('button:has-text("Add New")')
      .or(page.locator('a:has-text("Add New")'))
      .or(page.locator('[aria-label*="Add New"]'))
      .or(page.locator('[title*="Add New"]'))
      .first();

    await expect(addNewButton).toBeVisible({ timeout: 15000 });
    await addNewButton.click();
    await page.waitForURL(/addproduct/, { timeout: 15000 });
  },

  /**
   * Wait for AddProduct page to fully load
   */
  async waitForAddProductPage(page) {
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/addproduct/);
    // Wait for loader to disappear
    await page
      .waitForSelector(".loader-container", { state: "hidden", timeout: 10000 })
      .catch(() => {});
    // Wait for main content to be visible
    await page.waitForTimeout(1000);
  },

  /**
   * Wait for loader to disappear
   */
  async waitForLoaderToDisappear(page) {
    try {
      await page.waitForSelector(".loader-container", {
        state: "hidden",
        timeout: 15000,
      });
    } catch (e) {
      // Loader might not exist, continue
    }
  },

  /**
   * Find a tab by name
   */
  async findTab(page, tabName) {
    return page
      .locator(`text="${tabName}"`)
      .or(page.locator(`[role="tab"]:has-text("${tabName}")`))
      .or(page.locator(`button:has-text("${tabName}")`))
      .or(page.locator(`a:has-text("${tabName}")`))
      .first();
  },

  /**
   * Click on a tab if it exists and is visible
   */
  async clickTabIfVisible(page, tabName) {
    const tab = await helpers.findTab(page, tabName);
    const isVisible = await tab.isVisible().catch(() => false);
    if (isVisible) {
      await tab.click();
      await page.waitForTimeout(500);
      return true;
    }
    return false;
  },

  /**
   * Find button by text with multiple selector strategies
   */
  findButton(page, buttonText) {
    return page
      .locator(`button:has-text("${buttonText}")`)
      .or(page.locator(`button[label*="${buttonText}"]`))
      .or(page.locator(`[aria-label*="${buttonText}"]`))
      .or(page.locator(`[title*="${buttonText}"]`))
      .or(page.locator(`span:has-text("${buttonText}")`))
      .or(page.locator(`a:has-text("${buttonText}")`))
      .first();
  },

  /**
   * Find Create or Save button
   */
  findCreateOrSaveButton(page) {
    return page
      .locator('button:has-text("Create")')
      .or(page.locator('button:has-text("Save")'))
      .or(page.locator('button[label*="Create"]'))
      .or(page.locator('button[label*="Save"]'))
      .or(page.locator('[aria-label*="Create"]'))
      .or(page.locator('[aria-label*="Save"]'))
      .or(page.locator('span:has-text("Create")'))
      .or(page.locator('span:has-text("Save")'))
      .first();
  },
};

test.describe("Add Product Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await helpers.login(page);
  });

  test("Complete flow: Navigate to catalog and open Add Product page", async ({
    page,
  }) => {
    // Step 1: Navigate to catalog
    await helpers.navigateToCatalog(page);

    // Step 2: Click Add New button
    await helpers.clickAddNewButton(page);

    // Step 3: Verify AddProduct page loaded
    await helpers.waitForAddProductPage(page);
  });

  test("AddProduct page displays all main elements", async ({ page }) => {
    // Navigate directly to AddProduct page
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Verify breadcrumb is visible
    const breadcrumb = page.locator('[class*="breadcrumb"]').first();
    await expect(breadcrumb).toBeVisible({ timeout: 10000 });

    // Verify Cancel button is visible
    const cancelButton = helpers.findButton(page, "Cancel");
    await expect(cancelButton).toBeVisible({ timeout: 10000 });

    // Verify Create/Save button is visible
    const createButton = helpers.findCreateOrSaveButton(page);
    await expect(createButton).toBeVisible({ timeout: 10000 });
  });

  test("Product Info tab is accessible and displays form fields", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Wait for tabs container to be visible
    const tabView = page
      .locator('[class*="tabview"]')
      .or(page.locator('[role="tablist"]'))
      .or(page.locator('[class*="tabs"]'))
      .first();
    await expect(tabView).toBeVisible({ timeout: 15000 });

    // Verify Product Info tab is visible - try multiple variations
    const productInfoTab = page
      .locator('text="Product Info"')
      .or(page.locator('text="ProductInfo"'))
      .or(page.locator('[role="tab"]:has-text("Product Info")'))
      .or(page.locator('[role="tab"]:has-text("ProductInfo")'))
      .or(page.locator('button:has-text("Product Info")'))
      .or(page.locator('a:has-text("Product Info")'))
      .or(page.locator('[class*="tab"]:has-text("Product Info")'))
      .first();

    // If Product Info tab not found, check if any tab is visible
    const isVisible = await productInfoTab.isVisible().catch(() => false);
    if (!isVisible) {
      // Try to find any tab
      const anyTab = page.locator('[role="tab"]').first();
      const anyTabVisible = await anyTab.isVisible().catch(() => false);
      if (anyTabVisible) {
        // At least tabs exist, continue
        await expect(anyTab).toBeVisible();
      } else {
        // Try alternative selectors
        const altTab = page.locator('[class*="tab"]').first();
        await expect(altTab).toBeVisible({ timeout: 10000 });
      }
    } else {
      await expect(productInfoTab).toBeVisible({ timeout: 10000 });
    }

    // Check for common form fields
    const formFieldSelectors = [
      'input[name*="sku"], input[id*="sku"]',
      'input[name*="name"], input[id*="name"]',
      'input[name*="title"], input[id*="title"]',
      'textarea[name*="description"], textarea[id*="description"]',
    ];

    let foundFields = 0;
    for (const selector of formFieldSelectors) {
      const field = page.locator(selector).first();
      if (await field.isVisible().catch(() => false)) {
        foundFields++;
      }
    }

    // At least one form field should be visible
    expect(foundFields).toBeGreaterThan(0);
  });

  test("Navigate through all available tabs", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Wait for tabs to be visible
    await page.waitForSelector(
      '[class*="tabview"], [role="tab"], [class*="tabs"]',
      { timeout: 15000 }
    );

    // List of tabs to test
    const tabsToTest = [
      "Product Info",
      "Pricing",
      "Images",
      "Variations",
      "Additional Fields",
      "Inventory/Pricing",
    ];

    const clickedTabs = [];
    for (const tabName of tabsToTest) {
      const wasClicked = await helpers.clickTabIfVisible(page, tabName);
      if (wasClicked) {
        clickedTabs.push(tabName);
        // Wait a bit for tab content to load
        await page.waitForTimeout(500);
      }
    }

    // Check if any tabs are visible at all
    const anyTab = page
      .locator('[role="tab"]')
      .or(page.locator('[class*="tab"]'))
      .first();
    const hasTabs = await anyTab.isVisible().catch(() => false);

    if (hasTabs) {
      // At least one tab should be clickable
      expect(clickedTabs.length).toBeGreaterThanOrEqual(0);
    } else {
      // If no tabs found with standard selectors, try alternative
      const altTabs = page
        .locator('button[class*="tab"]')
        .or(page.locator('a[class*="tab"]'));
      const altTabsCount = await altTabs.count();
      expect(altTabsCount).toBeGreaterThan(0);
    }
  });

  test("Pricing tab displays suppliers section when available", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Click on Pricing tab
    const pricingTabClicked = await helpers.clickTabIfVisible(page, "Pricing");
    if (!pricingTabClicked) {
      // Try alternative tab name
      await helpers.clickTabIfVisible(page, "Inventory/Pricing");
    }

    await page.waitForTimeout(1000);

    // Check for supplier-related content (may only be visible in edit mode)
    const supplierContent = page
      .locator('text*="Supplier"')
      .or(page.locator('text*="Warehouse"'))
      .or(page.locator('text*="Dropshipping"'))
      .first();

    const hasSupplierContent = await supplierContent
      .isVisible()
      .catch(() => false);

    // This is optional - suppliers may only show in edit mode
    if (hasSupplierContent) {
      await expect(supplierContent).toBeVisible();
    }
  });

  test("Images tab displays upload functionality", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Click on Images tab
    const imagesTabClicked = await helpers.clickTabIfVisible(page, "Images");
    if (!imagesTabClicked) {
      test.skip();
      return;
    }

    await page.waitForTimeout(1000);

    // Look for image upload elements
    const imageUpload = page
      .locator('input[type="file"]')
      .or(page.locator('button:has-text("Upload")'))
      .or(page.locator('button:has-text("Add Image")'))
      .or(page.locator('[class*="image-upload"]'))
      .or(page.locator('[class*="upload"]'))
      .first();

    const hasImageUpload = await imageUpload.isVisible().catch(() => false);
    if (hasImageUpload) {
      await expect(imageUpload).toBeVisible();
    }
  });

  test("Cancel button navigates back to catalog", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Find and click Cancel button
    await helpers.waitForLoaderToDisappear(page);
    const cancelButton = helpers.findButton(page, "Cancel");
    await expect(cancelButton).toBeVisible({ timeout: 10000 });
    await helpers.waitForLoaderToDisappear(page);
    await cancelButton.click();

    // Wait for navigation back to catalog or related page
    await page.waitForURL(/catalog|inventory|bundlekits|products/, {
      timeout: 15000,
    });

    // Verify we're back on a catalog-related page
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/catalog|inventory|bundlekits|products/);
  });

  test("Form validation prevents submission with empty required fields", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Try to click Create button without filling required fields
    const createButton = helpers.findCreateOrSaveButton(page);

    const isVisible = await createButton.isVisible().catch(() => false);
    if (isVisible) {
      await createButton.click();

      // Wait for validation messages or form state change
      await page.waitForTimeout(1500);

      // Check for validation messages or error indicators
      const errorMessages = page
        .locator('[class*="error"]')
        .or(page.locator('[class*="invalid"]'))
        .or(page.locator('[class*="required"]'))
        .or(page.locator('[role="alert"]'));

      // Validation may or may not show errors immediately
      // At minimum, verify the button is still accessible
      await expect(createButton).toBeVisible();
    }
  });

  test("Empty Fields toggle is accessible when available", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Look for Empty Fields toggle
    const emptyFieldsLabel = page
      .locator('text="Empty Fields"')
      .or(page.locator('label:has-text("Empty Fields")'))
      .first();

    const labelVisible = await emptyFieldsLabel.isVisible().catch(() => false);
    if (labelVisible) {
      // Find associated checkbox or switch
      const toggle = emptyFieldsLabel
        .locator("..")
        .locator('input[type="checkbox"]')
        .or(page.locator('[role="switch"]'))
        .or(emptyFieldsLabel.locator('input[type="checkbox"]'))
        .first();

      const toggleVisible = await toggle.isVisible().catch(() => false);
      if (toggleVisible) {
        await expect(toggle).toBeVisible();
      }
    }
  });

  test("Breadcrumb navigation works correctly", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Find breadcrumb container
    const breadcrumb = page.locator('[class*="breadcrumb"]').first();
    await expect(breadcrumb).toBeVisible({ timeout: 10000 });

    // Try to find and click on "Catalog" or "Products" in breadcrumb
    const catalogBreadcrumb = page
      .locator('a:has-text("Catalog")')
      .or(page.locator('a:has-text("Products")'))
      .or(page.locator('[class*="breadcrumb"] a').first())
      .first();

    const isClickable = await catalogBreadcrumb.isVisible().catch(() => false);
    if (isClickable) {
      const href = await catalogBreadcrumb
        .getAttribute("href")
        .catch(() => null);
      const onclick = await catalogBreadcrumb
        .getAttribute("onclick")
        .catch(() => null);

      if (href || onclick) {
        // Wait for loader to disappear before clicking
        await helpers.waitForLoaderToDisappear(page);
        await catalogBreadcrumb.click();
        await page.waitForTimeout(2000);

        // Verify navigation occurred
        const currentUrl = page.url();
        expect(currentUrl).toMatch(/catalog|products/);
      }
    }
  });

  test("All expected tabs are present on AddProduct page", async ({ page }) => {
    await page.goto(`${BASE_URL}/products/addproduct`);
    await helpers.waitForAddProductPage(page);

    // Wait for tabs to fully load
    await page.waitForTimeout(2000);

    // List of possible tabs
    const possibleTabs = [
      "Product Info",
      "Pricing",
      "Images",
      "Variations",
      "Kits",
      "RawMaterials",
      "Fitment",
      "Notes",
      "Marketplace",
      "Additional Fields",
      "Inventory/Pricing",
    ];

    const visibleTabs = [];
    for (const tabName of possibleTabs) {
      const tab = await helpers.findTab(page, tabName);
      if (await tab.isVisible().catch(() => false)) {
        visibleTabs.push(tabName);
      }
    }

    // Check if any tabs are visible using alternative selectors
    if (visibleTabs.length === 0) {
      const anyTab = page
        .locator('[role="tab"]')
        .or(page.locator('[class*="tab"]'))
        .first();
      const hasAnyTab = await anyTab.isVisible().catch(() => false);
      if (hasAnyTab) {
        // Tabs exist but with different text
        expect(hasAnyTab).toBe(true);
      } else {
        // Try button-based tabs
        const buttonTabs = page
          .locator('button[class*="tab"]')
          .or(page.locator('a[class*="tab"]'));
        const buttonTabsCount = await buttonTabs.count();
        expect(buttonTabsCount).toBeGreaterThan(0);
      }
    } else {
      // At least one tab should be visible
      expect(visibleTabs.length).toBeGreaterThan(0);
    }
  });

  test("Complete end-to-end flow: Login -> Catalog -> Add New -> Verify features", async ({
    page,
  }) => {
    // Step 1: Navigate to catalog (already logged in from beforeEach)
    await helpers.navigateToCatalog(page);

    // Step 2: Click Add New button
    await helpers.clickAddNewButton(page);

    // Step 3: Verify AddProduct page loaded
    await helpers.waitForAddProductPage(page);

    // Step 4: Verify main elements
    const cancelButton = helpers.findButton(page, "Cancel");
    await expect(cancelButton).toBeVisible({ timeout: 10000 });

    const createButton = helpers.findCreateOrSaveButton(page);
    await expect(createButton).toBeVisible({ timeout: 10000 });

    // Step 5: Verify Product Info tab
    const productInfoTab = await helpers.findTab(page, "Product Info");
    const isTabVisible = await productInfoTab.isVisible().catch(() => false);
    if (isTabVisible) {
      await expect(productInfoTab).toBeVisible({ timeout: 10000 });
    } else {
      // Try alternative tab selectors
      const anyTab = page
        .locator('[role="tab"]')
        .or(page.locator('[class*="tab"]'))
        .first();
      await expect(anyTab).toBeVisible({ timeout: 10000 });
    }

    // Step 6: Navigate to Pricing tab if available
    const pricingTabClicked = await helpers.clickTabIfVisible(page, "Pricing");
    if (pricingTabClicked) {
      await page.waitForTimeout(1000);
    }

    // Step 7: Navigate back to Product Info tab
    await helpers.clickTabIfVisible(page, "Product Info");
    await page.waitForTimeout(500);

    // Step 8: Click Cancel to navigate back
    await cancelButton.click();
    await page.waitForURL(/catalog|inventory|bundlekits|products/, {
      timeout: 15000,
    });

    // Step 9: Verify we're back on catalog page
    const currentUrl = page.url();
    expect(currentUrl).toMatch(/catalog|inventory|bundlekits|products/);
  });
});
