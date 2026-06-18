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
} from "../api/schemas";

export const mockUser = {
  id: 1,
  name: "Ada Learner",
  email: "ada@example.com",
  locale: "de",
  timezone: "Europe/Berlin",
};

export const fixtures = {
  login: () => loginResponseSchema.parse({ data: mockUser }),
  user: (locale: "de" | "en" = "de", timezone = "Europe/Berlin") =>
    userResponseSchema.parse({ data: { ...mockUser, locale, timezone } }),
  preferences: (locale: "de" | "en" = "de", timezone = "Europe/Berlin") =>
    preferencesResponseSchema.parse({ data: { locale, timezone } }),
  learningPaths: () =>
    learningPathsResponseSchema.parse({
      data: [
        {
          id: 10,
          slug: "algebra-foundations",
          title: "Algebra Foundations",
          subject: "Math",
          estimated_minutes: 15,
          node_count: 3,
        },
      ],
    }),
  learningPath: () =>
    learningPathDetailResponseSchema.parse({
      data: {
        id: 10,
        title: "Algebra Foundations",
        nodes: [
          {
            id: 201,
            title: "Lineare Gleichungen lösen",
            position: 1,
          },
          {
            id: 202,
            title: "Gleichungen mit Klammern lösen",
            position: 2,
          },
          {
            id: 203,
            title: "Lineare Gleichungen aus Texten aufstellen",
            position: 3,
          },
        ],
        intro_explanations: {
          new: {
            title: "Lineare Gleichungen sind kleine Rückwärtsrätsel.",
            body: "Du suchst die Zahl, die eine Aussage wahr macht: 2x + 3 = 11. Erst entfernst du, was x stört, dann bleibt x allein.",
            usefulness: "Du kannst unbekannte Werte ausrechnen, statt sie zu raten.",
          },
          rough: {
            title: "Du kennst die Idee wahrscheinlich schon: beide Seiten bleiben im Gleichgewicht.",
            body: "Der Trick ist, jeden Schritt auf beiden Seiten gleich zu machen. So wird aus einer vollen Gleichung nach und nach x = ...",
            usefulness: "Du rechnest sauberer und erkennst schneller, welcher Schritt als Nächstes passt.",
          },
          confident: {
            title: "Hier geht es nicht um die Regel, sondern um Tempo und Sicherheit.",
            body: "Du prüfst, ob du Gleichungen ohne Umweg umformen kannst und wo Klammern oder Textaufgaben dich kurz ausbremsen.",
            usefulness: "Du machst die Grundlagen automatisch genug für schwierigere Aufgaben.",
          },
        },
      },
    }),
  todayStartPath: () =>
    todaySchema.parse({
      data: [
        {
          type: "start_path",
          title: "Algebra Foundations starten",
          estimated_minutes: 15,
          priority: 1,
          target: { type: "learning_path", id: 10 },
        },
      ],
      meta: { limit: 3 },
    }),
  todayTask: () =>
    todaySchema.parse({
      data: [
        {
          type: "task",
          title: "Lineare Gleichungen als kleiner Denkimpuls",
          estimated_minutes: 5,
          priority: 1,
          target: { type: "task", id: 800 },
        },
      ],
      meta: { limit: 3 },
    }),
  todayThreeActions: () =>
    todaySchema.parse({
      data: [
        {
          type: "review",
          title: "Kleine Wiederholung zu linearen Gleichungen",
          estimated_minutes: 5,
          priority: 1,
          target: { type: "review", id: 501 },
        },
        {
          type: "task",
          title: "Klammern in Gleichungen anschauen",
          estimated_minutes: 8,
          priority: 2,
          target: { type: "task", id: 801 },
        },
        {
          type: "task",
          title: "Textgleichungen aufstellen",
          estimated_minutes: 10,
          priority: 3,
          target: { type: "task", id: 802 },
        },
      ],
      meta: { limit: 3 },
    }),
  todayFourReturned: () =>
    todaySchema.parse({
      data: [
        {
          type: "task",
          title: "Erste sichtbare Aufgabe",
          estimated_minutes: 5,
          priority: 1,
          target: { type: "task", id: 800 },
        },
        {
          type: "review",
          title: "Sichtbare kleine Wiederholung",
          estimated_minutes: 5,
          priority: 2,
          target: { type: "review", id: 501 },
        },
        {
          type: "task",
          title: "Dritte sichtbare Aufgabe",
          estimated_minutes: 8,
          priority: 3,
          target: { type: "task", id: 801 },
        },
        {
          type: "task",
          title: "Nicht rendern",
          estimated_minutes: 8,
          priority: 4,
          target: { type: "task", id: 802 },
        },
      ],
      meta: { limit: 3, hidden_due_reviews: 99 },
    }),
  progress: () =>
    progressSummaryResponseSchema.parse({
      data: { active_paths: 1, practiced_nodes: 1, review_due_nodes: 0, retained_nodes: 1, reviews_due: 0 },
    }),
  enrollment: (selfAssessment: "new" | "rough" | "confident" | null = null) =>
    enrollmentResponseSchema.parse({
      data: { id: 300, learning_path_id: 10, status: "active", self_assessment: selfAssessment, started_at: "2026-06-18T09:00:00Z" },
    }),
  task: (id = 800) =>
    taskResponseSchema.parse({
      data: {
        id,
        task_version_id: 1200,
        type: "numeric",
        prompt: "Loese 2x + 3 = 11.",
        input: { kind: "number" },
        estimated_minutes: 5,
      },
    }),
  startedAttempt: () =>
    startedTaskAttemptResponseSchema.parse({
      data: { id: 4000, task_id: 800, task_version_id: 1200, status: "started" },
    }),
  taskResult: (result: "correct" | "incorrect" | "unsure" | "skipped" = "correct") =>
    taskAttemptResultResponseSchema.parse({
      data: {
        id: 4000,
        result,
        feedback_key: `numeric_${result}`,
        feedback_text: resultText(result),
        mastery: { learning_node_id: 201, status: result === "correct" ? "practiced" : "review_due" },
        review_created: result !== "correct",
        review_scheduled: result !== "correct",
        next_state: result === "correct" ? "practiced" : "review_scheduled",
        ...(result === "correct" ? {} : { review_id: 501 }),
      },
    }),
  review: () =>
    reviewDetailResponseSchema.parse({
      data: {
        id: 501,
        learning_node: { id: 201, title: "Lineare Gleichungen loesen" },
        task: {
          id: 800,
          task_version_id: 1200,
          type: "numeric",
          prompt: "Loese 2x + 3 = 11.",
          input: { kind: "number" },
          estimated_minutes: 5,
        },
        due_at: "2026-06-18T09:00:00Z",
      },
    }),
  reviewAnswer: (result: "correct" | "incorrect" | "unsure" | "skipped" = "correct") =>
    reviewAnswerResponseSchema.parse({
      data: {
        review_id: 501,
        attempt_id: 4100,
        result,
        feedback_key: `review_${result}`,
        feedback_text: resultText(result),
        status: result === "correct" ? "completed" : "scheduled",
        next_due_at: result === "correct" ? null : "2026-06-19T09:00:00Z",
        interval_days: result === "correct" ? null : 1,
        mastery: { learning_node_id: 201, previous_status: "review_due", status: result === "correct" ? "retained" : "review_due" },
        review_scheduled: result !== "correct",
        next_state: result === "correct" ? "retained" : "review_scheduled",
        mastery_transition: { previous_status: "review_due", status: result === "correct" ? "retained" : "review_due" },
      },
    }),
};

function resultText(result: "correct" | "incorrect" | "unsure" | "skipped") {
  if (result === "correct") return "Ziehe zuerst 3 ab und teile dann durch 2.";
  if (result === "incorrect") return "Ein guter Start wäre: Entferne zuerst die 3 auf beiden Seiten.";
  if (result === "unsure") return "Diese Stelle kommt später in einer leichteren Form wieder.";
  return "Nuvio legt diese Aufgabe für später beiseite.";
}
