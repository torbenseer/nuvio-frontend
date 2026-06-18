import { QueryClient, QueryClientProvider, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Link,
  Outlet,
  RouterProvider,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { cloneElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { ApiClient, type SubmitPayload } from "../api/client";
import { type ApiErrorKind, isApiError } from "../api/errors";
import { queryKeys } from "../api/queryKeys";
import type { LearningPathSummary, ProgressSummary, TodayAction } from "../api/schemas";
import { loadRuntimeConfig } from "../config";
import { initI18n, resolveInitialLocale, type SupportedLocale } from "../i18n";

type RouterContext = {
  api: ApiClient;
  queryClient: QueryClient;
};

const config = loadRuntimeConfig();
const api = new ApiClient(config.apiBaseUrl);
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => !(isApiError(error) && error.status === 401) && failureCount < 2,
      staleTime: 15_000,
    },
  },
});

function sessionQueryOptions() {
  return {
    queryKey: queryKeys.session.current,
    queryFn: () => api.currentUser(),
    retry: false,
  };
}

const feedbackSearchSchema = z.object({
  result: z.enum(["correct", "incorrect", "unsure", "skipped"]).optional(),
  feedback_text: z.string().optional(),
  review_scheduled: z.union([z.boolean(), z.string()]).optional(),
  source: z.enum(["task", "review"]).optional(),
});

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: LoginScreen,
});

const protectedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "protected",
  beforeLoad: async ({ context, location }) => {
    try {
      await context.queryClient.ensureQueryData(sessionQueryOptions());
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        throw redirect({ to: "/login", search: { redirect: location.href } });
      }
      throw error;
    }
  },
  component: ProtectedLayout,
});

const todayRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/",
  component: TodayScreen,
});

const startPathRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/start-path/$learningPathId",
  component: StartPathScreen,
});

const taskRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/task/$taskId",
  component: TaskScreen,
});

const reviewRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/review/$reviewId",
  component: ReviewScreen,
});

const feedbackRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/feedback",
  validateSearch: (search) => feedbackSearchSchema.parse(search),
  component: FeedbackScreen,
});

const settingsRoute = createRoute({
  getParentRoute: () => protectedRoute,
  path: "/settings",
  component: SettingsScreen,
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  protectedRoute.addChildren([todayRoute, startPathRoute, taskRoute, reviewRoute, feedbackRoute, settingsRoute]),
]);

const router = createRouter({
  routeTree,
  context: { api, queryClient },
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} context={{ api, queryClient }} />
    </QueryClientProvider>
  );
}

export function resetAppForTests() {
  queryClient.clear();
}

function RootLayout() {
  return <Outlet />;
}

function ProtectedLayout() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const router = useRouter();
  const session = useQuery(sessionQueryOptions());
  const logout = useMutation({
    mutationFn: () => api.logout(),
    onSettled: async () => {
      queryClient.clear();
      await router.navigate({ to: "/login" });
    },
  });

  useEffect(() => {
    if (session.data?.locale) {
      void initI18n(resolveInitialLocale(session.data.locale));
    }
  }, [session.data?.locale]);

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text)]">
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="font-semibold">
            {t("appName")}
          </Link>
          <nav className="flex flex-wrap items-center justify-end gap-2 text-sm" aria-label="App">
            <Link to="/" className="rounded-sm px-2 py-1">
              {t("today")}
            </Link>
            <Link to="/settings" className="rounded-sm px-2 py-1">
              {t("settings")}
            </Link>
            <button className="rounded-sm border border-[var(--color-border)] px-3 py-1" onClick={() => logout.mutate()} type="button">
              {t("logout")}
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

function LoginScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [message, setMessage] = useState<string | null>(null);
  const form = useForm<{ email: string; password: string }>();
  const login = useMutation({
    mutationFn: (values: { email: string; password: string }) => api.login(values),
    onMutate: () => setMessage(null),
    onSuccess: async (user) => {
      queryClient.setQueryData(queryKeys.session.current, user);
      await initI18n(resolveInitialLocale(user.locale));
      await navigate({ to: "/" });
    },
    onError: (error) => {
      if (isApiError(error) && error.kind === "network") setMessage(t("login.network"));
      else setMessage(t("login.invalid"));
    },
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4">
      <form
        aria-label={t("login.heading")}
        className="w-full max-w-sm rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-panel)]"
        onSubmit={form.handleSubmit((values) => login.mutate(values))}
      >
        <h1 className="mb-5 text-[22px] font-semibold leading-tight">{t("login.heading")}</h1>
        <Field label={t("login.email")} error={form.formState.errors.email ? t("errors.validation") : undefined}>
          <input className="input" type="email" {...form.register("email", { required: true })} />
        </Field>
        <Field label={t("login.password")} error={form.formState.errors.password ? t("errors.validation") : undefined}>
          <input className="input" type="password" {...form.register("password", { required: true })} />
        </Field>
        {message ? (
          <p className="mb-4 text-sm text-[var(--color-error)]" role="alert">
            {message}
          </p>
        ) : null}
        <Button className="w-full" disabled={login.isPending}>
          {login.isPending ? t("login.submitting") : t("login.submit")}
        </Button>
      </form>
    </main>
  );
}

function TodayScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const today = useQuery({ queryKey: queryKeys.today.current, queryFn: () => api.today() });
  const progress = useQuery({ queryKey: queryKeys.progress.summary, queryFn: () => api.progressSummary() });
  const actions = today.data ?? [];

  const openAction = async (action: TodayAction) => {
    if (action.type === "start_path") {
      await navigate({ to: "/start-path/$learningPathId", params: { learningPathId: String(action.target.id) } });
    }
    if (action.type === "task") await navigate({ to: "/task/$taskId", params: { taskId: String(action.target.id) } });
    if (action.type === "review") await navigate({ to: "/review/$reviewId", params: { reviewId: String(action.target.id) } });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(420px,640px)_minmax(280px,1fr)]">
      <section aria-labelledby="today-heading">
        <h1 id="today-heading" className="text-[28px] font-semibold leading-tight">
          {t("today")}
        </h1>
        <p className="mt-2 text-[var(--color-text-muted)]">{t("todayScreen.helper")}</p>
        <div className="mt-5 grid gap-3" aria-label="Today actions">
          {today.isLoading ? <SkeletonRows /> : null}
          {today.isError ? <ErrorState error={today.error} retry={() => void today.refetch()} title={t("todayScreen.loadError")} /> : null}
          {!today.isLoading && !today.isError && actions.length === 0 ? (
            <EmptyState title={t("todayScreen.empty")} />
          ) : null}
          {actions.map((action) => (
            <TodayActionCard key={`${action.type}-${action.target.id}`} action={action} onOpen={() => void openAction(action)} />
          ))}
        </div>
      </section>
      <ProgressSummaryPanel progress={progress.data} loading={progress.isLoading} />
    </div>
  );
}

function TodayActionCard({ action, onOpen }: { action: TodayAction; onOpen: () => void }) {
  const { t } = useTranslation();
  const label =
    action.type === "start_path"
      ? t("todayScreen.startPath")
      : action.type === "review"
        ? t("todayScreen.review")
        : action.type === "progress_only"
          ? t("todayScreen.progressOnly")
          : t("todayScreen.task");

  return (
    <article className={`today-action ${action.type === "review" ? "today-action-review" : ""}`}>
      <div>
        <h2 className="max-w-[42ch] text-[18px] font-semibold leading-snug">{action.title}</h2>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t("todayScreen.minutes", { count: action.estimated_minutes })}</p>
      </div>
      <Button className="mt-3 w-fit" onClick={onOpen} type="button">
        {label}
      </Button>
    </article>
  );
}

function ProgressSummaryPanel({ progress, loading }: { progress?: ProgressSummary; loading: boolean }) {
  const { t } = useTranslation();
  const hasAnyProgress = progress ? progress.active_paths + progress.practiced_nodes + progress.review_due_nodes + progress.retained_nodes > 0 : false;

  return (
    <aside className="h-fit rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-4" aria-label={t("progress.title")}>
      <h2 className="text-[18px] font-semibold">{t("progress.title")}</h2>
      {loading ? <p className="mt-3 text-sm text-[var(--color-text-muted)]">...</p> : null}
      {progress ? (
        <>
          <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <Stat label={t("progress.activePaths")} value={progress.active_paths} />
            <Stat label={t("progress.practiced")} value={progress.practiced_nodes} />
            <Stat label={t("progress.reviewDue")} value={progress.review_due_nodes} />
            <Stat label={t("progress.retained")} value={progress.retained_nodes} />
            <Stat label={t("progress.reviewsDue")} value={progress.reviews_due} />
          </dl>
          {!hasAnyProgress ? <p className="mt-3 text-sm text-[var(--color-text-muted)]">{t("progress.empty")}</p> : null}
        </>
      ) : null}
    </aside>
  );
}

function StartPathScreen() {
  const { learningPathId } = startPathRoute.useParams();
  const selectedPathId = Number(learningPathId);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const paths = useQuery({ queryKey: queryKeys.learningPaths.list, queryFn: () => api.learningPaths() });
  const startPath = useMutation({
    mutationFn: (pathId: number) => api.startPath(pathId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.today.current });
      await queryClient.invalidateQueries({ queryKey: queryKeys.progress.summary });
      await navigate({ to: "/" });
    },
  });
  const sortedPaths = useMemo(() => sortPaths(paths.data ?? [], selectedPathId), [paths.data, selectedPathId]);

  return (
    <section className="mx-auto max-w-2xl" aria-labelledby="start-path-heading">
      <h1 id="start-path-heading" className="text-[22px] font-semibold leading-tight">
        {t("startPath.heading")}
      </h1>
      <div className="mt-5 grid gap-3">
        {paths.isLoading ? <SkeletonRows /> : null}
        {paths.isError ? <ErrorState error={paths.error} retry={() => void paths.refetch()} title={t("startPath.loadError")} /> : null}
        {!paths.isLoading && !paths.isError && sortedPaths.length === 0 ? <EmptyState title={t("startPath.empty")} /> : null}
        {sortedPaths.map((path) => (
          <article key={path.id} className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-panel)]">
            <h2 className="text-[18px] font-semibold">{path.title}</h2>
            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
              {path.subject ? `${path.subject} · ` : ""}
              {t("todayScreen.minutes", { count: path.estimated_minutes })} · {t("startPath.nodes", { count: path.node_count })}
            </p>
            <Button className="mt-3" disabled={startPath.isPending} onClick={() => startPath.mutate(path.id)} type="button">
              {startPath.isPending ? t("startPath.starting") : t("startPath.start")}
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}

function sortPaths(paths: LearningPathSummary[], selectedPathId: number) {
  return [...paths].sort((a, b) => {
    if (a.id === selectedPathId) return -1;
    if (b.id === selectedPathId) return 1;
    if (a.slug === "algebra-foundations") return -1;
    if (b.slug === "algebra-foundations") return 1;
    return a.title.localeCompare(b.title);
  });
}

function TaskScreen() {
  const { taskId } = taskRoute.useParams();
  const id = Number(taskId);
  const { t } = useTranslation();
  const task = useQuery({ queryKey: queryKeys.tasks.detail(id), queryFn: () => api.task(id) });

  if (task.isLoading) return <WorkSurface title={t("task.heading")} prompt={t("task.loading")} />;
  if (task.isError) return <ErrorState error={task.error} title={t("task.unavailable")} retry={() => void task.refetch()} />;
  if (!task.data) return null;

  return <AnswerSurface prompt={task.data.prompt} submitKind="task" taskId={task.data.id} taskVersionId={task.data.task_version_id} />;
}

function ReviewScreen() {
  const { reviewId } = reviewRoute.useParams();
  const id = Number(reviewId);
  const { t } = useTranslation();
  const review = useQuery({ queryKey: queryKeys.reviews.detail(id), queryFn: () => api.review(id) });

  if (review.isLoading) return <WorkSurface title={t("task.reviewHeading")} prompt={t("task.reviewLoading")} />;
  if (review.isError) return <ErrorState error={review.error} title={t("task.unavailable")} retry={() => void review.refetch()} />;
  if (!review.data) return null;

  return <AnswerSurface prompt={review.data.task.prompt} submitKind="review" reviewId={review.data.id} />;
}

function AnswerSurface(
  props: { prompt: string; submitKind: "task"; taskId: number; taskVersionId: number } | { prompt: string; submitKind: "review"; reviewId: number },
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [screenError, setScreenError] = useState<string | null>(null);
  const form = useForm<{ answer: string }>();
  const submit = useMutation({
    mutationFn: async (payload: SubmitPayload) => {
      if (props.submitKind === "review") return api.answerReview(props.reviewId, payload);
      const attempt = await api.startTaskAttempt({ task_id: props.taskId, task_version_id: props.taskVersionId });
      return api.submitTaskAttempt(attempt.id, payload);
    },
    onMutate: () => {
      setFieldError(null);
      setScreenError(null);
    },
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.today.current });
      await queryClient.invalidateQueries({ queryKey: queryKeys.progress.summary });
      await navigate({
        to: "/feedback",
        search: {
          source: props.submitKind,
          result: result.result,
          feedback_text: result.feedback_text,
          review_scheduled: result.review_scheduled,
        },
      });
    },
    onError: (error) => {
      if (isApiError(error) && error.kind === "validation") {
        setFieldError(firstFieldError(error.fieldErrors) ?? t("errors.validation"));
      } else if (isApiError(error) && error.kind === "conflict") {
        setScreenError(t("task.duplicate"));
      } else {
        setScreenError(t(errorKey(error)));
      }
    },
  });

  const submitAnswer = (values: { answer: string }) => {
    const normalized = values.answer.trim().replace(",", ".");
    const numericValue = Number(normalized);

    if (values.answer.trim() === "" || Number.isNaN(numericValue)) {
      setFieldError(t("task.answerRequired"));
      return;
    }

    submit.mutate({ answer: { value: numericValue } });
  };

  const submitRecovery = (result: "unsure" | "skipped") => submit.mutate({ result });

  return (
    <WorkSurface title={props.submitKind === "review" ? t("task.reviewHeading") : t("task.heading")} prompt={props.prompt}>
      <form className="mt-5" onSubmit={form.handleSubmit(submitAnswer)}>
        <Field label={t("task.answer")} helper={t("task.answerHelp")} error={fieldError ?? undefined}>
          <input className="input" inputMode="decimal" aria-invalid={Boolean(fieldError)} {...form.register("answer")} />
        </Field>
        {screenError ? (
          <p className="mt-3 text-sm text-[var(--color-warning)]" role="alert">
            {screenError}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button disabled={submit.isPending}>{submit.isPending ? t("task.submitting") : t("task.submit")}</Button>
          <Button variant="secondary" disabled={submit.isPending} onClick={() => submitRecovery("unsure")} type="button">
            {t("task.unsure")}
          </Button>
          <Button variant="secondary" disabled={submit.isPending} onClick={() => submitRecovery("skipped")} type="button">
            {t("task.skip")}
          </Button>
        </div>
      </form>
    </WorkSurface>
  );
}

function FeedbackScreen() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = feedbackRoute.useSearch();
  const reviewScheduled = search.review_scheduled === true || search.review_scheduled === "true";
  const fallback = search.result ? t(`feedback.${search.result}`) : t("feedback.incorrect");

  return (
    <section className="mx-auto max-w-xl rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-5" aria-labelledby="feedback-heading">
      <h1 id="feedback-heading" className="text-[22px] font-semibold">
        {t("feedback.heading")}
      </h1>
      <p className="mt-3 max-w-[58ch]" aria-live="polite">
        {search.feedback_text ?? fallback}
      </p>
      {reviewScheduled ? <p className="mt-3 text-sm text-[var(--color-text-muted)]">{t("feedback.reviewScheduled")}</p> : null}
      <Button className="mt-5" onClick={() => void navigate({ to: "/" })} type="button">
        {t("feedback.return")}
      </Button>
    </section>
  );
}

function SettingsScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const session = useQuery(sessionQueryOptions());
  const [saved, setSaved] = useState(false);
  const form = useForm<{ locale: SupportedLocale; timezone: string }>({
    values: {
      locale: session.data?.locale === "en" ? "en" : "de",
      timezone: session.data?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });
  const save = useMutation({
    mutationFn: (values: { locale: SupportedLocale; timezone: string }) => api.updatePreferences(values),
    onMutate: () => setSaved(false),
    onSuccess: async (preferences) => {
      await initI18n(preferences.locale);
      queryClient.setQueryData(queryKeys.session.current, (current: unknown) =>
        current && typeof current === "object" ? { ...current, locale: preferences.locale, timezone: preferences.timezone } : current,
      );
      await queryClient.invalidateQueries({ queryKey: queryKeys.session.current });
      setSaved(true);
    },
  });

  return (
    <form
      className="mx-auto max-w-xl rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
      onSubmit={form.handleSubmit((values) => save.mutate(values))}
    >
      <h1 className="text-[22px] font-semibold">{t("settings")}</h1>
      <Field label={t("settingsScreen.language")}>
        <select className="input" {...form.register("locale")}>
          <option value="de">Deutsch</option>
          <option value="en">English</option>
        </select>
      </Field>
      <Field label={t("settingsScreen.timezone")}>
        <input className="input" {...form.register("timezone", { required: true })} />
      </Field>
      {save.isError ? <p className="mt-3 text-sm text-[var(--color-error)]">{t("settingsScreen.saveError")}</p> : null}
      {saved ? <p className="mt-3 text-sm text-[var(--color-success)]">{t("settingsScreen.saved")}</p> : null}
      <Button className="mt-5" disabled={save.isPending}>
        {save.isPending ? t("settingsScreen.saving") : t("settingsScreen.save")}
      </Button>
    </form>
  );
}

function WorkSurface({ title, prompt, children }: { title: string; prompt: string; children?: ReactNode }) {
  return (
    <section className="mx-auto max-w-3xl rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-5" aria-labelledby="work-heading">
      <h1 id="work-heading" className="text-[22px] font-semibold leading-tight">
        {title}
      </h1>
      <p className="mt-5 max-w-[68ch] text-base leading-relaxed">{prompt}</p>
      {children}
    </section>
  );
}

type FieldControlProps = {
  id?: string;
  "aria-describedby"?: string;
};

function Field({ label, helper, error, children }: { label: string; helper?: string; error?: string; children: ReactElement<FieldControlProps> }) {
  const id = useStableId(label);
  const controlId = `${id}-control`;
  const errorId = `${id}-error`;
  const helperId = `${id}-helper`;
  const describedBy = error ? errorId : helper ? helperId : undefined;
  const control = isValidElement<FieldControlProps>(children)
    ? cloneElement(children, {
        id: children.props.id ?? controlId,
        "aria-describedby": children.props["aria-describedby"] ?? describedBy,
      })
    : children;

  return (
    <div className="mt-4">
      <label className="mb-1 block text-sm font-medium" htmlFor={controlId}>
        {label}
      </label>
      {control}
      {helper ? (
        <span id={helperId} className="mt-1 block text-sm text-[var(--color-text-muted)]">
          {helper}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} className="mt-1 block text-sm text-[var(--color-error)]">
          {error}
        </span>
      ) : null}
    </div>
  );
}

function Button({
  children,
  className = "",
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  const classes =
    variant === "primary"
      ? "rounded-sm bg-[var(--color-primary)] px-4 py-2 font-semibold text-white disabled:opacity-70"
      : "rounded-sm border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 font-semibold text-[var(--color-text)] disabled:opacity-70";

  return (
    <button className={`${classes} ${className}`} {...props}>
      {children}
    </button>
  );
}

function ErrorState({ title, error, retry }: { title: string; error: unknown; retry: () => void }) {
  const { t } = useTranslation();

  return (
    <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-4" role="alert">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-[var(--color-text-muted)]">{t(errorKey(error))}</p>
      <Button className="mt-3" onClick={retry} type="button" variant="secondary">
        {t("todayScreen.retry")}
      </Button>
    </div>
  );
}

function EmptyState({ title }: { title: string }) {
  return <p className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] p-4">{title}</p>;
}

function SkeletonRows() {
  return (
    <>
      <div className="h-24 animate-pulse rounded-md bg-[var(--color-surface-muted)]" />
      <div className="h-24 animate-pulse rounded-md bg-[var(--color-surface-muted)]" />
    </>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-[var(--color-text-muted)]">{label}</dt>
      <dd className="text-lg font-semibold">{value}</dd>
    </div>
  );
}

function firstFieldError(fieldErrors?: Record<string, string[]>) {
  return Object.values(fieldErrors ?? {})[0]?.[0];
}

function errorKey(error: unknown): `errors.${string}` {
  if (!isApiError(error)) return "errors.unknown";

  const map: Record<ApiErrorKind, `errors.${string}`> = {
    unauthenticated: "errors.unknown",
    forbidden: "errors.forbidden",
    not_found: "errors.notFound",
    conflict: "errors.conflict",
    validation: "errors.validation",
    network: "errors.network",
    contract_parse: "errors.contract",
    unknown: "errors.unknown",
  };

  return map[error.kind];
}

function useStableId(seed: string) {
  const ref = useRef<string | null>(null);

  if (!ref.current) {
    ref.current = seed.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  }

  return ref.current;
}
