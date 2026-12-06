import type { ErrorOrigin } from "./ErrorOrigin";

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  message: string;
  error: ErrorOrigin;
  statusCode: number;
  timestamp: Date;
  errors: Record<string, unknown> | null;
  path: string | null;
  method: string | null;
};
