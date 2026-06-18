import { z } from "zod";

import { ApiError, normalizeParseError } from "./errors";
import {
  enrollmentResponseSchema,
  learningPathDetailResponseSchema,
  learningPathsResponseSchema,
  loginResponseSchema,
  preferencesResponseSchema,
  progressSummaryResponseSchema,
  reviewAnswerResponseSchema,
  reviewDetailResponseSchema,
  startedTaskAttemptResponseSchema,
  taskAttemptResultResponseSchema,
  taskResponseSchema,
  todaySchema,
  userResponseSchema,
} from "./schemas";
import type { SelfAssessment } from "./schemas";

type RequestBody = Record<string, unknown>;
type RequestInit = { method?: string; body?: RequestBody; headers?: Record<string, string> };

export type NumericAnswerPayload = { answer: { value: number } };
export type RecoveryPayload = { result: "unsure" | "skipped" };
export type SubmitPayload = NumericAnswerPayload | RecoveryPayload;

export class ApiClient {
  constructor(private readonly baseUrl: string) {}

  getCsrfCookie() {
    return this.requestNoContent("/sanctum/csrf-cookie");
  }

  async login(credentials: { email: string; password: string }) {
    await this.getCsrfCookie();
    return this.request("/login", loginResponseSchema, {
      method: "POST",
      body: credentials,
    });
  }

  logout() {
    return this.requestNoContent("/logout", { method: "POST" });
  }

  currentUser() {
    return this.request("/api/user", userResponseSchema);
  }

  updatePreferences(payload: { locale: "de" | "en"; timezone: string }) {
    return this.request("/api/user/preferences", preferencesResponseSchema, {
      method: "PUT",
      body: payload,
    });
  }

  today() {
    return this.request("/api/today", todaySchema);
  }

  learningPaths() {
    return this.request("/api/learning-paths", learningPathsResponseSchema);
  }

  learningPath(learningPathId: number) {
    return this.request(`/api/learning-paths/${learningPathId}`, learningPathDetailResponseSchema);
  }

  startPath(learningPathId: number, payload: { self_assessment?: SelfAssessment } = {}) {
    return this.request(`/api/learning-paths/${learningPathId}/start`, enrollmentResponseSchema, {
      method: "POST",
      body: payload,
    });
  }

  task(taskId: number) {
    return this.request(`/api/tasks/${taskId}`, taskResponseSchema);
  }

  startTaskAttempt(payload: { task_id: number; task_version_id: number }) {
    return this.request("/api/task-attempts/start", startedTaskAttemptResponseSchema, {
      method: "POST",
      body: payload,
    });
  }

  submitTaskAttempt(attemptId: number, payload: SubmitPayload) {
    return this.request(`/api/task-attempts/${attemptId}/submit`, taskAttemptResultResponseSchema, {
      method: "POST",
      body: payload,
    });
  }

  review(reviewId: number) {
    return this.request(`/api/reviews/${reviewId}`, reviewDetailResponseSchema);
  }

  answerReview(reviewId: number, payload: SubmitPayload) {
    return this.request(`/api/reviews/${reviewId}/answer`, reviewAnswerResponseSchema, {
      method: "POST",
      body: payload,
    });
  }

  progressSummary() {
    return this.request("/api/progress/summary", progressSummaryResponseSchema);
  }

  private async request<T extends z.ZodTypeAny>(path: string, schema: T, init: RequestInit = {}): Promise<z.infer<T>["data"]> {
    const response = await this.fetch(path, init);
    const json = await response.json();
    this.throwForErrorResponse(response, json);

    try {
      return schema.parse(json).data;
    } catch (error) {
      throw normalizeParseError(error);
    }
  }

  private async requestNoContent(
    path: string,
    init: RequestInit = {},
  ): Promise<void> {
    const response = await this.fetch(path, init);
    if (response.status === 204 || response.ok) {
      return;
    }

    const json = await this.safeJson(response);
    this.throwForErrorResponse(response, json);
  }

  private async fetch(path: string, init: RequestInit): Promise<Response> {
    const method = init.method ?? "GET";
    const headers = {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...csrfHeaders(method),
      ...mockHeaders(path),
      ...init.headers,
    };

    try {
      return await window.fetch(new URL(path, this.baseUrl), {
        method,
        credentials: "include",
        headers,
        body: init.body ? JSON.stringify(init.body) : undefined,
      });
    } catch {
      throw new ApiError("network", "API is not reachable.");
    }
  }

  private async safeJson(response: Response): Promise<unknown> {
    try {
      return await response.json();
    } catch {
      return undefined;
    }
  }

  private throwForErrorResponse(response: Response, json: unknown): void {
    if (response.ok) {
      return;
    }

    const body = z
      .object({
        message: z.string().optional(),
        errors: z.record(z.array(z.string())).optional(),
      })
      .safeParse(json);
    const message = body.success ? (body.data.message ?? "API request failed.") : "API request failed.";
    const fieldErrors = body.success ? body.data.errors : undefined;

    if (response.status === 401) throw new ApiError("unauthenticated", message, 401, fieldErrors);
    if (response.status === 403) throw new ApiError("forbidden", message, 403, fieldErrors);
    if (response.status === 404) throw new ApiError("not_found", message, 404, fieldErrors);
    if (response.status === 409) throw new ApiError("conflict", message, 409, fieldErrors);
    if (response.status === 422) throw new ApiError("validation", message, 422, fieldErrors);

    throw new ApiError("unknown", message, response.status, fieldErrors);
  }
}

function csrfHeaders(method: string): Record<string, string> {
  if (method.toUpperCase() === "GET") {
    return {};
  }

  const token = document.cookie
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("XSRF-TOKEN="))
    ?.slice("XSRF-TOKEN=".length);

  return token ? { "X-XSRF-TOKEN": decodeURIComponent(token) } : {};
}

function mockHeaders(path: string): Record<string, string> {
  if (import.meta.env.VITE_ENABLE_MSW !== "true" || path !== "/api/today") {
    return {};
  }

  const scenario = new URLSearchParams(window.location.search).get("mockToday");
  return scenario ? { "X-Nuvio-Mock-Today": scenario } : {};
}
