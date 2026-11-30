import { apiRequest } from './client';
import type {
  HealthResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
} from '../types';

export function register(payload: RegisterRequest): Promise<User> {
  return apiRequest<User>('/api/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function checkHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return apiRequest<HealthResponse>('/api/health', { signal });
}
