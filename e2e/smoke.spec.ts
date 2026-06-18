import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.waitForFunction(() => window.__nuvioMswReady === true);
  await postMock(page, "http://localhost:8000/__mock/reset", {});
});

test("renders login shell", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /einloggen|log in/i })).toBeVisible();
  await expect(page.getByLabel(/e-mail|email/i)).toBeVisible();
  await expect(page.getByLabel(/passwort|password/i)).toBeVisible();
});

test("logs in and renders Today via MSW", async ({ page }) => {
  await login(page);

  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await expect(page.getByText("Algebra Foundations starten")).toBeVisible();
  await expect(page.getByLabel("Stand")).toBeVisible();
});

test("starts path from Today action", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Pfad starten" }).click();

  await expect(page.getByRole("heading", { name: "Algebra Foundations" })).toBeVisible();
  await expect(page.getByText("Wie nah ist dir das Thema gerade?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mit erster Aufgabe starten" })).toBeDisabled();
  await page.getByRole("radio", { name: /Neu für mich/ }).click();
  await expect(page.getByText("Lineare Gleichungen sind kleine Rückwärtsrätsel.")).toBeVisible();
  await page.getByRole("button", { name: "Mit erster Aufgabe starten" }).click();

  await expect(page.getByRole("heading", { name: "Aufgabe" })).toBeVisible();
  await expect(page.getByText("Loese 2x + 3 = 11.")).toBeVisible();
});

test("Today caps a four-action response", async ({ page }) => {
  await page.goto("/?mockToday=four");

  await expect(page.getByText("Erste sichtbare Aufgabe")).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.getByText("Nicht rendern")).toHaveCount(0);
});

test("submits a correct task answer", async ({ page }) => {
  await page.goto("/task/800");
  await expect(page.getByText("Loese 2x + 3 = 11.")).toBeVisible();
  await page.getByLabel("Antwort").fill("4");
  await page.getByRole("button", { name: "Antwort prüfen" }).click();

  await expect(page.getByRole("heading", { name: "Rückmeldung" })).toBeVisible();
  await expect(page.getByText("Richtig. Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();
});

test("marks task unsure", async ({ page }) => {
  await page.goto("/task/800");
  await page.getByRole("button", { name: "Unsicher" }).click();

  await expect(page.getByText("Nicht sicher? Passt. Nuvio plant eine kurze Wiederholung.")).toBeVisible();
  await expect(page.getByText("Nuvio bringt diese Stelle später wieder.")).toBeVisible();
});

test("skips task", async ({ page }) => {
  await page.goto("/task/800");
  await page.getByRole("button", { name: "Überspringen" }).click();

  await expect(page.getByText("Für jetzt übersprungen. Nuvio nimmt es später wieder auf.")).toBeVisible();
  await expect(page.getByText("Nuvio bringt diese Stelle später wieder.")).toBeVisible();
});

test("answers a review", async ({ page }) => {
  await page.goto("/review/501");
  await expect(page.getByRole("heading", { name: "Review" })).toBeVisible();
  await page.getByLabel("Antwort").fill("4");
  await page.getByRole("button", { name: "Antwort prüfen" }).click();

  await expect(page.getByRole("heading", { name: "Rückmeldung" })).toBeVisible();
  await expect(page.getByText("Richtig. Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();
});

test("returns from feedback to Today", async ({ page }) => {
  await page.goto("/feedback?result=unsure&feedback_text=Unsicher%20markiert.&review_scheduled=true");

  await expect(page.getByText("Unsicher markiert.")).toBeVisible();
  await page.getByRole("button", { name: "Zurück zu Heute" }).click();

  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
});

test("changes Settings language", async ({ page }) => {
  await page.goto("/settings");
  await page.getByLabel("Sprache").selectOption("en");
  await page.getByRole("button", { name: "Speichern" }).click();

  await expect(page.getByText("Saved")).toBeVisible();
  await expect(page.getByRole("link", { name: "Today" })).toBeVisible();
});

test("keeps Today usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?mockToday=three");

  await expect(page.getByRole("heading", { name: "Heute" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
});

test("keeps Start Path assessment usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/start-path/10");

  await expect(page.getByRole("heading", { name: "Algebra Foundations" })).toBeVisible();
  await page.getByRole("radio", { name: /Ich kenne es grob/ }).click();
  await expect(page.getByText("Du kennst die Idee wahrscheinlich schon: beide Seiten bleiben im Gleichgewicht.")).toBeVisible();
  await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
});

async function login(page: Page) {
  await page.getByLabel(/e-mail|email/i).fill("ada@example.com");
  await page.getByLabel(/passwort|password/i).fill("secret");
  await page.getByRole("button", { name: /einloggen|log in/i }).click();
}

async function postMock(page: Page, path: string, body: Record<string, unknown>) {
  const ok = await page.evaluate(
    async ({ path: targetPath, body: payload }) => {
      const response = await fetch(targetPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      return response.ok;
    },
    { path, body },
  );

  expect(ok).toBe(true);
}
