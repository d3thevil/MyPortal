import type { ErrorRequestHandler, RequestHandler } from "express";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const notFound: RequestHandler = (_request, _response, next) => {
  next(new ApiError(404, "NOT_FOUND", "Route not found."));
};

export const handleError: ErrorRequestHandler = (
  error: unknown,
  _request,
  response,
  next,
) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  let failure: ApiError;
  if (error instanceof ApiError) {
    failure = error;
  } else if (
    error &&
    typeof error === "object" &&
    "type" in error &&
    error.type === "entity.parse.failed"
  ) {
    failure = new ApiError(
      400,
      "INVALID_JSON",
      "Request body must contain valid JSON.",
    );
  } else if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 413
  ) {
    failure = new ApiError(
      413,
      "PAYLOAD_TOO_LARGE",
      "Request body is too large.",
    );
  } else if (
    error &&
    typeof error === "object" &&
    "status" in error &&
    error.status === 415
  ) {
    failure = new ApiError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Request encoding or charset is not supported.",
    );
  } else {
    console.error(
      "Unhandled API error:",
      error instanceof Error ? error.name : "Unknown error",
    );
    failure = new ApiError(
      500,
      "INTERNAL_ERROR",
      "An unexpected error occurred.",
    );
  }

  response.set("Cache-Control", "no-store");
  response.status(failure.status).json({
    success: false,
    error: { code: failure.code, message: failure.message },
  });
};
