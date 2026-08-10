import { getStoredToken, clearAuthSession } from "@/lib/auth-storage";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_BASE_URL && typeof window !== "undefined") {
  // Fails loudly in the browser console rather than silently hitting a relative URL.
  console.error("NEXT_PUBLIC_API_URL is not configured - see .env.example.");
}

/** Shape of the ProblemDetails / ValidationProblemDetails responses the backend's GlobalExceptionHandler and [ApiController] auto-validation both return. */
interface ProblemDetailsBody {
  title?: string;
  status?: number;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(status: number, message: string, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

/** Raised when the stored token is missing/expired/rejected (401). Callers can catch this to force a re-login. */
export class UnauthenticatedError extends ApiError {
  constructor(message: string) {
    super(401, message);
    this.name = "UnauthenticatedError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Set to skip attaching the Authorization header (only the login endpoint needs this). */
  anonymous?: boolean;
};

async function parseErrorBody(response: Response): Promise<ProblemDetailsBody | null> {
  try {
    return (await response.json()) as ProblemDetailsBody;
  } catch {
    return null;
  }
}

function buildErrorMessage(body: ProblemDetailsBody | null, fallback: string): string {
  if (!body) return fallback;
  if (body.errors) {
    const messages = Object.values(body.errors).flat();
    if (messages.length > 0) return messages.join(" ");
  }
  return body.title ?? fallback;
}

export async function apiRequest<TResponse>(path: string, options: RequestOptions = {}): Promise<TResponse> {
  if (!API_BASE_URL) {
    throw new ApiError(0, "The application is misconfigured: NEXT_PUBLIC_API_URL is not set.");
  }

  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (!options.anonymous) {
    const token = getStoredToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch {
    throw new ApiError(0, "Could not reach the server. Check your connection and that the API is running.");
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  if (!response.ok) {
    const body = await parseErrorBody(response);

    if (response.status === 401) {
      clearAuthSession();
      throw new UnauthenticatedError(buildErrorMessage(body, "Your session has expired. Please log in again."));
    }

    const fallback =
      response.status === 403
        ? "You do not have permission to perform this action."
        : response.status === 404
          ? "The requested item could not be found."
          : `Request failed (${response.status}).`;

    throw new ApiError(response.status, buildErrorMessage(body, fallback), body?.errors);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as TResponse;
}
