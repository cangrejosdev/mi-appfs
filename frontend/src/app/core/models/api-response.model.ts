export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'offline';
  service: string;
  database: 'connected' | 'disconnected' | 'unknown';
  timestamp: string;
  message?: string;
}
