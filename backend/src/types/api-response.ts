export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export function okResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    error: null
  };
}

export function errorResponse<T = null>(error: string, data: T | null = null): ApiResponse<T> {
  return {
    success: false,
    data,
    error
  };
}
