import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

/**
 * Standard API response wrapper
 */
export function apiResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Standard API error response
 */
export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      error: message,
      details,
    },
    { status }
  );
}

/**
 * Handle Zod validation errors
 */
export function handleValidationError(error: ZodError) {
  const fieldErrors = error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
  }));

  return apiError('Validation failed', 400, fieldErrors);
}

/**
 * Handle generic errors
 */
export function handleError(error: unknown) {
  console.error('API Error:', error);

  if (error instanceof ZodError) {
    return handleValidationError(error);
  }

  if (error instanceof Error) {
    // Check for specific error messages
    if (error.message === 'Unauthorized' || error.message.includes('Unauthorized')) {
      return apiError('Unauthorized', 401);
    }

    if (error.message === 'Forbidden' || error.message.includes('Forbidden')) {
      return apiError('Forbidden', 403);
    }

    if (error.message.includes('not found')) {
      return apiError(error.message, 404);
    }

    return apiError(error.message, 500);
  }

  return apiError('Internal server error', 500);
}

/**
 * Parse request body as JSON
 */
export async function parseRequestBody<T>(request: Request): Promise<T> {
  try {
    return await request.json();
  } catch {
    throw new Error('Invalid JSON body');
  }
}

/**
 * Extract pagination from URL search params
 */
export function getPaginationParams(url: URL) {
  const page = Math.max(1, parseInt(url.searchParams.get('page') || '1'));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get('limit') || '20')));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

/**
 * Create paginated response
 */
export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
) {
  return apiResponse({
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
}
