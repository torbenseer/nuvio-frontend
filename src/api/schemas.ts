import { z } from "zod";

export const responseMetaSchema = z.record(z.unknown()).default({});

export function dataEnvelope<T extends z.ZodTypeAny>(dataSchema: T) {
  return z.object({
    data: dataSchema,
    meta: responseMetaSchema.optional(),
  });
}

export const userSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string().email(),
  locale: z.string(),
  timezone: z.string(),
});

export const userPreferencesSchema = z.object({
  locale: z.enum(["de", "en"]),
  timezone: z.string(),
});

export const learningPathSummarySchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string(),
  subject: z.string().nullable(),
  estimated_minutes: z.number(),
  node_count: z.number(),
});

export const selfAssessmentSchema = z.enum(["new", "rough", "confident"]);

export const introExplanationSchema = z.object({
  title: z.string(),
  body: z.string(),
  usefulness: z.string(),
});

export const learningPathDetailSchema = z.object({
  id: z.number(),
  title: z.string(),
  nodes: z.array(
    z.object({
      id: z.number(),
      title: z.string(),
      position: z.number(),
    }),
  ),
  intro_explanations: z.object({
    new: introExplanationSchema,
    rough: introExplanationSchema,
    confident: introExplanationSchema,
  }),
});

export const todayActionSchema = z.object({
  type: z.enum(["review", "task", "start_path", "progress_only"]),
  title: z.string(),
  estimated_minutes: z.number(),
  priority: z.number(),
  target: z.object({
    type: z.enum(["review", "task", "learning_path", "progress"]),
    id: z.number(),
  }),
});

export const todaySchema = dataEnvelope(z.array(todayActionSchema)).transform((payload) => ({
  ...payload,
  data: payload.data.slice(0, 3),
}));

export const enrollmentSchema = z.object({
  id: z.number(),
  learning_path_id: z.number(),
  status: z.string(),
  self_assessment: selfAssessmentSchema.nullable(),
  started_at: z.string().nullable(),
});

export const taskInputSchema = z.object({
  kind: z.literal("number"),
});

export const taskSchema = z.object({
  id: z.number(),
  task_version_id: z.number(),
  type: z.literal("numeric"),
  prompt: z.string(),
  input: taskInputSchema,
  estimated_minutes: z.number(),
});

export const startedTaskAttemptSchema = z.object({
  id: z.number(),
  task_id: z.number(),
  task_version_id: z.number(),
  status: z.literal("started"),
});

const masterySchema = z.object({
  learning_node_id: z.number(),
  status: z.string(),
});

export const taskAttemptResultSchema = z.object({
  id: z.number(),
  result: z.enum(["correct", "incorrect", "unsure", "skipped"]),
  feedback_key: z.string(),
  feedback_text: z.string(),
  mastery: masterySchema,
  review_created: z.boolean(),
  review_scheduled: z.boolean(),
  next_state: z.enum(["practiced", "review_scheduled"]),
  review_id: z.number().optional(),
});

export const reviewDetailSchema = z.object({
  id: z.number(),
  learning_node: z.object({
    id: z.number(),
    title: z.string(),
  }),
  task: taskSchema,
  due_at: z.string().nullable(),
});

export const reviewAnswerSchema = z.object({
  review_id: z.number(),
  attempt_id: z.number(),
  result: z.enum(["correct", "incorrect", "unsure", "skipped"]),
  feedback_key: z.string(),
  feedback_text: z.string(),
  status: z.string(),
  next_due_at: z.string().nullable(),
  interval_days: z.number().nullable(),
  mastery: z.object({
    learning_node_id: z.number(),
    previous_status: z.string(),
    status: z.string(),
  }),
  review_scheduled: z.boolean(),
  next_state: z.enum(["retained", "review_scheduled"]),
  mastery_transition: z.object({
    previous_status: z.string(),
    status: z.string(),
  }),
});

export const progressSummarySchema = z.object({
  active_paths: z.number(),
  practiced_nodes: z.number(),
  review_due_nodes: z.number(),
  retained_nodes: z.number(),
  reviews_due: z.number(),
});

export const loginResponseSchema = dataEnvelope(userSchema);
export const userResponseSchema = dataEnvelope(userSchema);
export const preferencesResponseSchema = dataEnvelope(userPreferencesSchema);
export const learningPathsResponseSchema = dataEnvelope(z.array(learningPathSummarySchema));
export const learningPathDetailResponseSchema = dataEnvelope(learningPathDetailSchema);
export const enrollmentResponseSchema = dataEnvelope(enrollmentSchema);
export const taskResponseSchema = dataEnvelope(taskSchema);
export const startedTaskAttemptResponseSchema = dataEnvelope(startedTaskAttemptSchema);
export const taskAttemptResultResponseSchema = dataEnvelope(taskAttemptResultSchema);
export const reviewDetailResponseSchema = dataEnvelope(reviewDetailSchema);
export const reviewAnswerResponseSchema = dataEnvelope(reviewAnswerSchema);
export const progressSummaryResponseSchema = dataEnvelope(progressSummarySchema);

export type User = z.infer<typeof userSchema>;
export type LearningPathSummary = z.infer<typeof learningPathSummarySchema>;
export type LearningPathDetail = z.infer<typeof learningPathDetailSchema>;
export type SelfAssessment = z.infer<typeof selfAssessmentSchema>;
export type TodayAction = z.infer<typeof todayActionSchema>;
export type Task = z.infer<typeof taskSchema>;
export type ReviewDetail = z.infer<typeof reviewDetailSchema>;
export type TaskAttemptResult = z.infer<typeof taskAttemptResultSchema>;
export type ReviewAnswer = z.infer<typeof reviewAnswerSchema>;
export type ProgressSummary = z.infer<typeof progressSummarySchema>;
