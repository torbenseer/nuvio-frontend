export const queryKeys = {
  session: {
    current: ["session", "current"] as const,
  },
  today: {
    current: ["today", "current"] as const,
  },
  progress: {
    summary: ["progress", "summary"] as const,
  },
  learningPaths: {
    list: ["learning-paths", "list"] as const,
    detail: (learningPathId: number) => ["learning-paths", "detail", learningPathId] as const,
  },
  tasks: {
    detail: (taskId: number) => ["tasks", "detail", taskId] as const,
  },
  reviews: {
    detail: (reviewId: number) => ["reviews", "detail", reviewId] as const,
  },
};
