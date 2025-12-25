/**
 * Standardized API response types for consistent error handling
 * Use with Sonner toasts for user-friendly error messages
 */

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };

export interface ApiError {
  code: ErrorCode;
  message: string; // User-friendly message (safe to display in Sonner)
  details?: string; // Additional context (safe to display)
}

export type ErrorCode =
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "DUPLICATE_ENTRY"
  | "DATABASE_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "INTERNAL_ERROR";

const ERROR_MESSAGES: Record<ErrorCode, string> = {
  NOT_FOUND: "The requested resource was not found",
  VALIDATION_ERROR: "Invalid data provided",
  DUPLICATE_ENTRY: "This record already exists",
  DATABASE_ERROR: "A database error occurred. Please try again later",
  UNAUTHORIZED: "You must be logged in to perform this action",
  FORBIDDEN: "You don't have permission to perform this action",
  INTERNAL_ERROR: "An unexpected error occurred. Please try again later",
};

export function createError(
  code: ErrorCode,
  details?: string,
): { success: false; error: ApiError } {
  return {
    success: false,
    error: {
      code,
      message: ERROR_MESSAGES[code],
      details,
    },
  };
}

export function createSuccess<T>(data: T): { success: true; data: T } {
  return {
    success: true,
    data,
  };
}

/**
 * Safely handles database operations with proper error logging
 * Converts Prisma errors to user-friendly messages
 */
export function handleDatabaseError(
  error: unknown,
  operation: string,
): { success: false; error: ApiError } {
  // Log the full error server-side for debugging
  console.error(`[DB Error] ${operation}:`, error);

  // Check for Prisma-specific errors
  if (error && typeof error === "object" && "code" in error) {
    const prismaError = error as { code: string; meta?: { target?: string[] } };

    switch (prismaError.code) {
      case "P2002": // Unique constraint violation
        return createError(
          "DUPLICATE_ENTRY",
          `A record with this ${prismaError.meta?.target?.join(", ") || "value"} already exists`,
        );
      case "P2025": // Record not found
        return createError("NOT_FOUND");
      case "P2003": // Foreign key constraint failed
        return createError(
          "VALIDATION_ERROR",
          "Invalid reference to related record",
        );
      case "P2014": // Required relation violation
        return createError("VALIDATION_ERROR", "Missing required related data");
      default:
        return createError("DATABASE_ERROR");
    }
  }

  return createError("INTERNAL_ERROR");
}
