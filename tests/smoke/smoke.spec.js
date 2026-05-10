import { test, expect } from "@playwright/test";

test("smoke: load and convert json->csv", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toContainText("JSON para Excel");

  await page.fill("#jsonInput", '[{"nome":"Ana","idade":28}]');
  await page.click("#jsonToCsvBtn");

  await expect(page.locator("#csvOutput")).toHaveValue(/nome,idade/);
  await expect(page.locator("#jsonStatus")).toContainText("sucesso");
});
