export class ApiError extends Error {
  status: number;
  details?: Record<string, string[]>;

  constructor(message: string, status: number, details?: Record<string, string[]>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const parseError = async (response: Response): Promise<ApiError> => {
  let message = 'Произошла ошибка';
  let details: Record<string, string[]> | undefined;

  try {
    const body = (await response.json()) as {
      message?: string | string[];
      errors?: Record<string, string[]>;
    };

    if (Array.isArray(body.message)) {
      message = body.message.join(', ');
    } else if (body.message) {
      message = body.message;
    }

    details = body.errors;
  } catch {
    message = response.statusText || message;
  }

  return new ApiError(message, response.status, details);
};

export const apiRequest = async <T>(
  path: string,
  options?: RequestInit,
): Promise<T> => {
  const response = await fetch(`/api${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};
