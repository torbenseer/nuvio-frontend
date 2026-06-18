import { expect, test } from "@playwright/test";

test("real backend learner loop smoke", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel(/e-mail|email/i).fill("test@example.com");
  await page.getByLabel(/passwort|password/i).fill("password");
  await page.getByRole("button", { name: /einloggen|log in/i }).click();

  await expect(page.getByRole("heading", { name: /heute|today/i })).toBeVisible();
  await expect(page.getByRole("article").first()).toBeVisible();
  const initialActionCount = await page.getByRole("article").count();
  expect(initialActionCount).toBeLessThanOrEqual(3);
  await expect(page.getByLabel(/stand|status/i)).toBeVisible();

  if (await page.getByRole("button", { name: /pfad starten|start path/i }).first().isVisible()) {
    await page.getByRole("button", { name: /pfad starten|start path/i }).first().click();
    await expect(page.getByRole("heading", { name: /lernpfad starten|start learning path/i })).toBeVisible();
    await page.getByRole("button", { name: /pfad starten|start path/i }).first().click();
    await expect(page.getByRole("heading", { name: /heute|today/i })).toBeVisible();
  }

  const taskButton = page.getByRole("button", { name: /aufgabe starten|start task/i }).first();
  const reviewButton = page.getByRole("button", { name: /review öffnen|open review/i }).first();

  if ((await taskButton.count()) > 0) {
    await taskButton.click();
  } else {
    await expect(reviewButton).toBeVisible();
    await reviewButton.click();
  }

  await expect(page.getByLabel(/antwort|answer/i)).toBeVisible();
  await page.getByLabel(/antwort|answer/i).fill("4");
  await page.getByRole("button", { name: /antwort prüfen|check answer/i }).click();

  await expect(page.getByRole("heading", { name: /rückmeldung|feedback/i })).toBeVisible();
  await page.getByRole("button", { name: /zurück zu heute|back to today/i }).click();
  await expect(page.getByRole("heading", { name: /heute|today/i })).toBeVisible();
});
