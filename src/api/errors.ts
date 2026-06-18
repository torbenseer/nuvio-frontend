import { ZodError } from "zod";

export type ApiErrorKind =
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "validation"
  | "network"
  | "contract_parse"
  | "unknown";

export class ApiError extends Error {
  constructor(
    public readonly kind: ApiErrorKind,
    message: string,
    public readonly status?: number,
    public readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function normalizeParseError(error: unknown): ApiError {
  if (error instanceof ZodError) {
    return new ApiError("contract_parse", "API response did not match the expected contract.");
  }

  return new ApiError("unknown", "Unknown API response error.");
}
