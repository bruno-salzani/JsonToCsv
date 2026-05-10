import { test, expect } from "@playwright/test";

test("e2e: csv->json with auto delimiter", async ({ page }) => {
  await page.goto("/");
  await page.fill("#csvInput", "nome;idade\nAna;28");
  await page.selectOption("#delimiterSelect", "auto");
  await page.click("#csvToJsonBtn");

  const output = page.locator("#jsonOutput");
  await expect(output).toHaveValue(/"nome": "Ana"/);
  await expect(output).toHaveValue(/"idade": 28/);
});
