import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, test } from "vitest";

import { ApiClient } from "./client";
import { ApiError } from "./errors";

const baseUrl = "http://nuvio.test";
const requests: Array<{ method: string; url: string; body?: unknown }> = [];

const server = setupServer(
  http.get(`${baseUrl}/sanctum/csrf-cookie`, () => {
    requests.push({ method: "GET", url: "/sanctum/csrf-cookie" });
    return new HttpResponse(null, { status: 204 });
  }),
  http.post(`${baseUrl}/login`, async ({ request }) => {
    requests.push({ method: "POST", url: "/login", body: await request.json() });
    return HttpResponse.json({
      data: { id: 1, name: "Ada Learner", email: "ada@example.com", locale: "de", timezone: "Europe/Berlin" },
    });
  }),
  http.post(`${baseUrl}/logout`, () => {
    requests.push({ method: "POST", url: "/logout" });
    return new HttpResponse(null, { status: 204 });
  }),
  http.get(`${baseUrl}/api/user`, () =>
    HttpResponse.json({
      data: { id: 1, name: "Ada Learner", email: "ada@example.com", locale: "de", timezone: "Europe/Berlin" },
    }),
  ),
  http.get(`${baseUrl}/api/today`, ({ request }) => {
    requests.push({ method: "GET", url: new URL(request.url).pathname + new URL(request.url).search });
    return HttpResponse.json({
      data: [
        { type: "task", title: "Lineare Gleichungen ueben", estimated_minutes: 5, priority: 1, reason: "ignored", target: { type: "task", id: 10 } },
        { type: "review", title: "Kurz auffrischen", estimated_minutes: 5, priority: 2, target: { type: "review", id: 20 } },
        { type: "task", title: "Terme ordnen", estimated_minutes: 8, priority: 3, target: { type: "task", id: 11 } },
        { type: "task", title: "Nicht rendern", estimated_minutes: 8, priority: 4, target: { type: "task", id: 12 } },
      ],
      meta: { limit: 3, hidden_due_reviews: 99 },
    });
  }),
  http.post(`${baseUrl}/api/learning-paths/:id/start`, async ({ params, request }) => {
    requests.push({ method: "POST", url: `/api/learning-paths/${params.id}/start`, body: await request.json() });
    return HttpResponse.json({
      data: { id: 300, learning_path_id: Number(params.id), status: "active", self_assessment: "rough", started_at: "2026-06-18T09:00:00Z" },
    });
  }),
  http.get(`${baseUrl}/api/learning-paths/:id`, ({ params }) =>
    HttpResponse.json({
      data: {
        id: Number(params.id),
        title: "Algebra Foundations",
        nodes: [{ id: 5, title: "Lineare Gleichungen", position: 1 }],
        intro_explanations: {
          new: {
            title: "Lineare Gleichungen sind kleine Rückwärtsrätsel.",
            body: "Du suchst die Zahl, die eine Aussage wahr macht.",
            usefulness: "Du kannst unbekannte Werte ausrechnen.",
          },
          rough: {
            title: "Du kennst die Idee wahrscheinlich schon.",
            body: "Beide Seiten bleiben im Gleichgewicht.",
            usefulness: "Du erkennst den nächsten Schritt schneller.",
          },
          confident: {
            title: "Hier geht es um Tempo und Sicherheit.",
            body: "Du prüfst, ob die Grundlagen sitzen.",
            usefulness: "Du machst Wissen abrufbarer.",
          },
        },
      },
    }),
  ),
  http.get(`${baseUrl}/api/tasks/:id`, ({ params }) =>
    HttpResponse.json({
      data: { id: Number(params.id), task_version_id: 70, type: "numeric", prompt: "Loese x + 2 = 6.", input: { kind: "number" }, estimated_minutes: 5 },
    }),
  ),
  http.post(`${baseUrl}/api/task-attempts/start`, async ({ request }) => {
    requests.push({ method: "POST", url: "/api/task-attempts/start", body: await request.json() });
    return HttpResponse.json({ data: { id: 80, task_id: 10, task_version_id: 70, status: "started" } });
  }),
  http.post(`${baseUrl}/api/task-attempts/:id/submit`, async ({ params, request }) => {
    requests.push({ method: "POST", url: `/api/task-attempts/${params.id}/submit`, body: await request.json() });
    return HttpResponse.json({
      data: {
        id: Number(params.id),
        result: "incorrect",
        feedback_key: "numeric_incorrect",
        feedback_text: "Noch nicht ganz.",
        mastery: { learning_node_id: 5, status: "review_due" },
        review_created: true,
        review_scheduled: true,
        next_state: "review_scheduled",
        review_id: 90,
      },
    });
  }),
  http.get(`${baseUrl}/api/reviews/:id`, ({ params }) =>
    HttpResponse.json({
      data: {
        id: Number(params.id),
        learning_node: { id: 5, title: "Lineare Gleichungen" },
        task: { id: 10, task_version_id: 70, type: "numeric", prompt: "Loese x + 2 = 6.", input: { kind: "number" }, estimated_minutes: 5 },
        due_at: "2026-06-18T09:00:00Z",
      },
    }),
  ),
  http.post(`${baseUrl}/api/reviews/:id/answer`, async ({ params, request }) => {
    requests.push({ method: "POST", url: `/api/reviews/${params.id}/answer`, body: await request.json() });
    return HttpResponse.json({
      data: {
        review_id: Number(params.id),
        attempt_id: 81,
        result: "correct",
        feedback_key: "numeric_correct",
        feedback_text: "Richtig.",
        status: "completed",
        next_due_at: null,
        interval_days: 2,
        mastery: { learning_node_id: 5, previous_status: "review_due", status: "retained" },
        review_scheduled: false,
        next_state: "retained",
        mastery_transition: { previous_status: "review_due", status: "retained" },
      },
    });
  }),
  http.get(`${baseUrl}/api/progress/summary`, () =>
    HttpResponse.json({
      data: { active_paths: 1, practiced_nodes: 1, review_due_nodes: 0, retained_nodes: 1, reviews_due: 0 },
    }),
  ),
);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  requests.length = 0;
});
afterAll(() => server.close());

describe("ApiClient contracts", () => {
  const client = new ApiClient(baseUrl);

  test("runs Sanctum csrf, login, session, and logout with credentials", async () => {
    await expect(client.login({ email: "ada@example.com", password: "secret" })).resolves.toMatchObject({ email: "ada@example.com" });
    await expect(client.currentUser()).resolves.toMatchObject({ locale: "de", timezone: "Europe/Berlin" });
    await expect(client.logout()).resolves.toBeUndefined();
    expect(requests.map((request) => request.url)).toEqual(["/sanctum/csrf-cookie", "/login", "/logout"]);
  });

  test("loads Today without mode, ignores pressure metadata, and caps at three actions", async () => {
    const today = await client.today();
    expect(today).toHaveLength(3);
    expect(today[0]).not.toHaveProperty("reason");
    expect(requests[0]).toMatchObject({ method: "GET", url: "/api/today" });
  });

  test("parses start path, learning path detail, task, attempt submit, review, and progress contracts", async () => {
    await expect(client.startPath(10, { self_assessment: "rough" })).resolves.toMatchObject({
      learning_path_id: 10,
      status: "active",
      self_assessment: "rough",
    });
    expect(requests[0]).toMatchObject({ body: { self_assessment: "rough" } });
    await expect(client.learningPath(10)).resolves.toMatchObject({
      intro_explanations: {
        new: { title: "Lineare Gleichungen sind kleine Rückwärtsrätsel." },
      },
    });
    const task = await client.task(10);
    expect(task).toMatchObject({ id: 10, task_version_id: 70, type: "numeric" });
    const attempt = await client.startTaskAttempt({ task_id: task.id, task_version_id: task.task_version_id });
    await expect(client.submitTaskAttempt(attempt.id, { answer: { value: 3 } })).resolves.toMatchObject({ next_state: "review_scheduled", review_id: 90 });
    await expect(client.review(90)).resolves.toMatchObject({ learning_node: { title: "Lineare Gleichungen" } });
    await expect(client.answerReview(90, { result: "unsure" })).resolves.toMatchObject({ next_state: "retained" });
    await expect(client.progressSummary()).resolves.toMatchObject({ active_paths: 1, retained_nodes: 1 });
  });

  test("normalizes validation and contract parse errors", async () => {
    server.use(
      http.get(`${baseUrl}/api/user`, () => HttpResponse.json({ message: "The given data was invalid.", errors: { email: ["Required."] } }, { status: 422 })),
      http.get(`${baseUrl}/api/progress/summary`, () => HttpResponse.json({ data: { active_paths: "one" } })),
    );

    await expect(client.currentUser()).rejects.toMatchObject(new ApiError("validation", "The given data was invalid.", 422, { email: ["Required."] }));
    await expect(client.progressSummary()).rejects.toMatchObject({ kind: "contract_parse" });
  });
});
