import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

import { App, resetAppForTests } from "./App";
import { initI18n } from "../i18n";
import { fixtures } from "../mocks/fixtures";
import { resetMockState } from "../mocks/handlers";
import { server } from "../mocks/server";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  resetMockState();
  resetAppForTests();
});
afterAll(() => server.close());

describe("Nuvio first slice", () => {
  test("Login handles pending, failure, and success", async () => {
    server.use(
      http.post("*/login", async ({ request }) => {
        const body = (await request.json()) as { email?: string };
        await delay(50);

        if (body.email === "fail@example.com") {
          return HttpResponse.json({ message: "The provided credentials are incorrect." }, { status: 422 });
        }

        return HttpResponse.json(fixtures.login());
      }),
    );

    await renderApp("/login");
    const user = userEvent.setup();

    await user.type(screen.getByLabelText("E-Mail"), "fail@example.com");
    await user.type(screen.getByLabelText("Passwort"), "secret");
    await user.click(screen.getByRole("button", { name: "Einloggen" }));
    expect(await screen.findByRole("button", { name: "Wird angemeldet" })).toBeDisabled();
    expect(await screen.findByText("Das passt noch nicht: E-Mail oder Passwort prüfen.")).toBeVisible();

    await user.clear(screen.getByLabelText("E-Mail"));
    await user.type(screen.getByLabelText("E-Mail"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Einloggen" }));
    expect(await screen.findByRole("heading", { name: "Nächster Schritt" })).toBeVisible();
  });

  test("Today renders zero actions", async () => {
    server.use(http.get("*/api/today", () => HttpResponse.json({ data: [], meta: { limit: 3 } })));

    await renderApp("/");

    expect(await screen.findByText("Noch nichts vorbereitet. Wähle ein Thema, das dich gerade interessiert.")).toBeVisible();
  });

  test("Today renders one action", async () => {
    await renderApp("/");

    expect(await screen.findByText("Algebra Foundations starten")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(1);
  });

  test("Today renders three actions", async () => {
    server.use(http.get("*/api/today", () => HttpResponse.json(fixtures.todayThreeActions())));

    await renderApp("/");

    expect(await screen.findByText("Kleine Wiederholung zu linearen Gleichungen")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });

  test("Today defensively caps four returned actions to three", async () => {
    server.use(http.get("*/api/today", () => HttpResponse.json(fixtures.todayFourReturned())));

    await renderApp("/");

    expect(await screen.findByText("Erste sichtbare Aufgabe")).toBeVisible();
    expect(screen.getAllByRole("article")).toHaveLength(3);
    expect(screen.queryByText("Nicht rendern")).not.toBeInTheDocument();
  });

  test("Start Path asks for self-assessment before starting", async () => {
    await renderApp("/start-path/10");
    const user = userEvent.setup();

    expect(await screen.findByRole("heading", { name: "Algebra Foundations" })).toBeVisible();
    expect(screen.getByText("Wie vertraut fühlt sich das Thema gerade an?")).toBeVisible();
    expect(screen.getByRole("button", { name: "Wähle aus, wie vertraut es sich anfühlt." })).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: /Neu für mich/ }));
    expect(screen.getByText("Lineare Gleichungen sind kleine Rückwärtsrätsel.")).toBeVisible();

    await user.click(screen.getByRole("radio", { name: /Schon mal gesehen/ }));
    expect(screen.getByText("Du kennst die Idee wahrscheinlich schon: beide Seiten bleiben im Gleichgewicht.")).toBeVisible();

    await user.click(screen.getByRole("radio", { name: /Ich will es festigen/ }));
    expect(screen.getByText("Hier geht es nicht um die Regel, sondern um Tempo und Sicherheit.")).toBeVisible();
  });

  test("Start Path submits self-assessment and opens the first task", async () => {
    let started = false;
    let requestBody: unknown;
    server.use(
      http.get("*/api/today", () => HttpResponse.json(started ? fixtures.todayTask() : fixtures.todayStartPath())),
      http.post("*/api/learning-paths/:id/start", async ({ request }) => {
        requestBody = await request.json();
        started = true;
        return HttpResponse.json(fixtures.enrollment("rough"));
      }),
    );

    await renderApp("/start-path/10");
    const user = userEvent.setup();

    await user.click(await screen.findByRole("radio", { name: /Schon mal gesehen/ }));
    await user.click(screen.getByRole("button", { name: "Einstieg vorbereiten" }));

    expect(requestBody).toEqual({ self_assessment: "rough" });
    expect(await screen.findByText("Loese 2x + 3 = 11.")).toBeVisible();
  });

  test("Task supports numeric answer, unsure, and skip", async () => {
    await renderApp("/task/800");
    const user = userEvent.setup();

    expect(await screen.findByText("Loese 2x + 3 = 11.")).toBeVisible();
    await user.type(screen.getByLabelText("Antwort"), "4");
    await user.click(screen.getByRole("button", { name: "Antwort prüfen" }));
    expect(await screen.findByText("Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();

    await renderApp("/task/800");
    await user.click(await screen.findByRole("button", { name: "Unsicher" }));
    expect(await screen.findByText("Diese Stelle kommt später in einer leichteren Form wieder.")).toBeVisible();

    await renderApp("/task/800");
    await user.click(await screen.findByRole("button", { name: "Für später überspringen" }));
    expect(await screen.findByText("Nuvio legt diese Aufgabe für später beiseite.")).toBeVisible();
  });

  test("Review answer reaches feedback", async () => {
    await renderApp("/review/501");
    const user = userEvent.setup();

    expect(await screen.findByText("Loese 2x + 3 = 11.")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Antwort"), "4");
    await user.click(screen.getByRole("button", { name: "Antwort prüfen" }));

    expect(await screen.findByText("Ziehe zuerst 3 ab und teile dann durch 2.")).toBeVisible();
  });

  test("Feedback returns to Today", async () => {
    await renderApp("/feedback?result=unsure&feedback_text=Unsicher%20markiert.&review_scheduled=true");
    const user = userEvent.setup();

    expect(await screen.findByText("Unsicher markiert.")).toBeVisible();
    expect(screen.getByText("Nuvio bringt diesen Gedanken später ruhig wieder.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Weiter zum nächsten kleinen Schritt" }));
    expect(await screen.findByRole("heading", { name: "Nächster Schritt" })).toBeVisible();
  });

  test("Settings switches locale and persists preferences", async () => {
    await renderApp("/settings");
    const user = userEvent.setup();

    await user.selectOptions(await screen.findByLabelText("Sprache"), "en");
    await user.click(screen.getByRole("button", { name: "Änderungen speichern" }));

    expect(await screen.findByText("Saved")).toBeVisible();
    expect(document.documentElement.lang).toBe("en");
  });

  test("visible UI and fixtures avoid pressure and gamification copy", async () => {
    server.use(http.get("*/api/today", () => HttpResponse.json(fixtures.todayFourReturned())));
    await renderApp("/");

    await screen.findByText("Erste sichtbare Aufgabe");
    const scannedText = `${document.body.textContent ?? ""} ${JSON.stringify(fixtures)}`.toLowerCase();
    const forbidden = [
      "xp",
      "badge",
      "achievement",
      "streak",
      "reward level",
      "catch up",
      "behind",
      "failed",
      "lost progress",
      "rückstand",
      "nachholen",
      "verpasst",
      "überfällig",
    ];

    for (const word of forbidden) {
      expect(scannedText).not.toContain(word);
    }
  });
});

async function renderApp(path: string) {
  cleanup();
  resetAppForTests();
  await initI18n("de");
  window.history.pushState({}, "", path);
  const rendered = render(<App />);
  await waitFor(() => expect(document.documentElement.lang).toBeTruthy());
  return rendered;
}
