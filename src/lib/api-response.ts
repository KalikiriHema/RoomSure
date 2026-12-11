import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AppError } from "@/lib/errors";
import { getClientIp } from "@/lib/rate-limit";
import { trackApiUsage } from "@/lib/usage-tracker";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export function ok<T>(data: T, meta?: Record<string, unknown>, status = 200): NextResponse {
  const payload: ApiSuccessResponse<T> = meta ? { success: true, data, meta } : { success: true, data };
  return NextResponse.json(payload, { status });
}

export function fail(
  status: number,
  code: string,
  message: string,
  details?: unknown
): NextResponse {
  const payload: ApiErrorResponse = {
    success: false,
    error: details !== undefined ? { code, message, details } : { code, message },
  };
  return NextResponse.json(payload, { status });
}

/**
 * Global exception handler & API usage tracker wrapper for route handlers.
 */
export function withApiHandler(
  handler: (req: Request, context?: unknown) => Promise<NextResponse>
) {
  return async (req: Request, context?: unknown): Promise<NextResponse> => {
    const start = Date.now();
    const url = new URL(req.url);
    let response: NextResponse;

    try {
      response = await handler(req, context);
    } catch (error) {
      if (error instanceof AppError) {
        response = fail(error.statusCode, error.code, error.message, error.details);
      } else if (error instanceof ZodError) {
        response = fail(400, "VALIDATION_ERROR", "Invalid request payload", error.flatten());
      } else {
        console.error(`[API_ERROR] ${req.method} ${url.pathname}`, error);
        response = fail(500, "INTERNAL_ERROR", "An unexpected error occurred");
      }
    }

    trackApiUsage({
      endpoint: url.pathname,
      method: req.method,
      status: response.status,
      durationMs: Date.now() - start,
      ip: getClientIp(req),
    });

    return response;
  };
}
