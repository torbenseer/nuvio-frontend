import { expect, test, type Page } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.waitForFunction(() => window.__nuvioMswReady === true);
  await postMock(page, "http://localhost:8000/__mock/reset", {});
});

test("renders login shell", async ({ page }) => {
  await expect(page.getByRole("heading", { name: /lernen, ohne dich zu überfordern|learn without overwhelming yourself/i })).toBeVisible();
  await expect(page.getByLabel(/e-mail|email/i)).toBeVisible();
  await expect(page.getByLabel(/passwort|password/i)).toBeVisible();
});

test("logs in and renders next step via MSW", async ({ page }) => {
  await login(page);

  await expect(page.getByRole("heading", { name: "Nächster Schritt" })).toBeVisible();
  await expect(page.getByText("Algebra Foundations starten")).toBeVisible();
  await expect(page.getByLabel("Wo du gerade bist")).toBeVisible();
});

test("starts path from Today action", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Thema wählen" }).click();

  await expect(page.getByRole("heading", { name: "Algebra Foundations" })).toBeVisible();
  await expect(page.getByText("Wie vertraut fühlt sich das Thema gerade an?")).toBeVisible();
  await expect(page.getByRole("button", { name: "Wähle aus, wie vertraut es sich anfühlt." })).toBeDisabled();
  await page.getByText("Neu für mich").click();
  await expect(page.getByText("Lineare Gleichungen sind kleine Rückwärtsrätsel.")).toBeVisible();
  await page.getByRole("button", { name: "Einstieg vorbereiten" }).click();

  await expect(page.getByText("Kleiner Denkimpuls")).toBeVisible();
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

  await expect(page.getByRole("heading", { name: "Das passt." })).toBeVisible();
  await expect(page.getByText("Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();
});

test("marks task unsure", async ({ page }) => {
  await page.goto("/task/800");
  await page.getByRole("button", { name: "Unsicher" }).click();

  await expect(page.getByText("Diese Stelle kommt später in einer leichteren Form wieder.")).toBeVisible();
  await expect(page.getByText("Nuvio bringt diesen Gedanken später ruhig wieder.")).toBeVisible();
});

test("skips task", async ({ page }) => {
  await page.goto("/task/800");
  await page.getByRole("button", { name: "Für später überspringen" }).click();

  await expect(page.getByText("Nuvio legt diese Aufgabe für später beiseite.")).toBeVisible();
  await expect(page.getByText("Nuvio bringt diesen Gedanken später ruhig wieder.")).toBeVisible();
});

test("answers a review", async ({ page }) => {
  await page.goto("/review/501");
  await expect(page.getByText("Kleine Wiederholung", { exact: true })).toBeVisible();
  await page.getByLabel("Antwort").fill("4");
  await page.getByRole("button", { name: "Antwort prüfen" }).click();

  await expect(page.getByRole("heading", { name: "Das passt." })).toBeVisible();
  await expect(page.getByText("Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();
});

test("returns from feedback to next step", async ({ page }) => {
  await page.goto("/feedback?result=unsure&feedback_text=Unsicher%20markiert.&review_scheduled=true");

  await expect(page.getByText("Unsicher markiert.")).toBeVisible();
  await page.getByRole("button", { name: "Weiter zum nächsten kleinen Schritt" }).click();

  await expect(page.getByRole("heading", { name: "Nächster Schritt" })).toBeVisible();
});

test("changes Settings language", async ({ page }) => {
  await page.goto("/settings");
  await page.getByLabel("Sprache").selectOption("en");
  await page.getByRole("button", { name: "Änderungen speichern" }).click();

  await expect(page.getByText("Saved")).toBeVisible();
  await expect(page.getByRole("link", { name: "Next step" })).toBeVisible();
});

test("keeps Today usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?mockToday=three");

  await expect(page.getByRole("heading", { name: "Nächster Schritt" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(3);
  await expect(page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).resolves.toBe(true);
});

test("keeps Start Path assessment usable on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/start-path/10");

  await expect(page.getByRole("heading", { name: "Algebra Foundations" })).toBeVisible();
  await page.getByText("Schon mal gesehen").click();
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
