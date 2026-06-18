import { http, HttpResponse } from "msw";

import { fixtures } from "./fixtures";

let pathStarted = false;
let todayScenario: "default" | "empty" | "three" | "four" = "default";
let locale: "de" | "en" = "de";
let timezone = "Europe/Berlin";

export function resetMockState() {
  pathStarted = false;
  todayScenario = "default";
  locale = "de";
  timezone = "Europe/Berlin";
}

const resetHandler = () => {
  resetMockState();
  return new HttpResponse(null, { status: 204 });
};

const scenarioHandler = async ({ request }: { request: Request }) => {
  const body = (await request.json()) as { today?: typeof todayScenario; pathStarted?: boolean };
  todayScenario = body.today ?? todayScenario;
  pathStarted = body.pathStarted ?? pathStarted;

  return new HttpResponse(null, { status: 204 });
};

export const handlers = [
  http.post("/__mock/reset", resetHandler),
  http.post("*/__mock/reset", resetHandler),
  http.post("/__mock/scenario", scenarioHandler),
  http.post("*/__mock/scenario", scenarioHandler),
  http.get("*/sanctum/csrf-cookie", () => new HttpResponse(null, { status: 204 })),
  http.post("*/login", async ({ request }) => {
    const body = (await request.json()) as { email?: string };

    if (body.email === "fail@example.com") {
      return HttpResponse.json({ message: "The provided credentials are incorrect." }, { status: 422 });
    }

    return HttpResponse.json(fixtures.login());
  }),
  http.post("*/logout", () => new HttpResponse(null, { status: 204 })),
  http.get("*/api/user", () => HttpResponse.json(fixtures.user(locale, timezone))),
  http.put("*/api/user/preferences", async ({ request }) => {
    const body = (await request.json()) as { locale?: "de" | "en"; timezone?: string };
    locale = body.locale ?? locale;
    timezone = body.timezone ?? timezone;

    return HttpResponse.json(fixtures.preferences(locale, timezone));
  }),
  http.get("*/api/today", ({ request }) => {
    const headerScenario = request.headers.get("x-nuvio-mock-today");
    const referrerScenario = new URL(request.headers.get("referer") ?? "http://nuvio.test").searchParams.get("mockToday");
    const cookieScenario = request.headers
      .get("cookie")
      ?.split(";")
      .map((cookie) => cookie.trim().split("="))
      .find(([name]) => name === "mock_today")?.[1];
    const scenario = new URL(request.url).searchParams.get("scenario") ?? headerScenario ?? cookieScenario ?? referrerScenario ?? todayScenario;

    if (scenario === "empty") return HttpResponse.json({ data: [], meta: { limit: 3 } });
    if (scenario === "three") return HttpResponse.json(fixtures.todayThreeActions());
    if (scenario === "four") return HttpResponse.json(fixtures.todayFourReturned());

    return HttpResponse.json(pathStarted ? fixtures.todayTask() : fixtures.todayStartPath());
  }),
  http.get("*/api/progress/summary", () => HttpResponse.json(fixtures.progress())),
  http.get("*/api/learning-paths", () => HttpResponse.json(fixtures.learningPaths())),
  http.get("*/api/learning-paths/:id", () => HttpResponse.json(fixtures.learningPath())),
  http.post("*/api/learning-paths/:id/start", async ({ request }) => {
    const body = (await request.json().catch(() => ({}))) as { self_assessment?: "new" | "rough" | "confident" };
    pathStarted = true;
    return HttpResponse.json(fixtures.enrollment(body.self_assessment ?? null));
  }),
  http.get("*/api/tasks/:id", ({ params }) => HttpResponse.json(fixtures.task(Number(params.id)))),
  http.post("*/api/task-attempts/start", () => HttpResponse.json(fixtures.startedAttempt())),
  http.post("*/api/task-attempts/:id/submit", async ({ request }) => {
    const body = (await request.json()) as { result?: "unsure" | "skipped"; answer?: { value: number } };
    const result = body.result ?? (body.answer?.value === 4 ? "correct" : "incorrect");

    return HttpResponse.json(fixtures.taskResult(result));
  }),
  http.get("*/api/reviews/:id", () => HttpResponse.json(fixtures.review())),
  http.post("*/api/reviews/:id/answer", async ({ request }) => {
    const body = (await request.json()) as { result?: "unsure" | "skipped"; answer?: { value: number } };
    const result = body.result ?? (body.answer?.value === 4 ? "correct" : "incorrect");

    return HttpResponse.json(fixtures.reviewAnswer(result));
  }),
];
