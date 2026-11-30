export type Role = 'citizen' | 'admin';

export type IncidentStatus =
  | 'INREGISTRAT'
  | 'IN_LUCRU'
  | 'REZOLVAT'
  | 'RESPINS';

export interface User {
  id: number;
  username: string;
  email: string;
  role: Role;
  created_at: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface PublicDataset {
  id: number;
  dataset_name: string;
  category: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  imported_at: string;
}

export interface DatasetFilters {
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export interface Incident {
  id: number;
  user_id: number;
  title: string;
  category: string;
  description: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  status: IncidentStatus;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface IncidentFilters {
  status?: IncidentStatus | '';
  category?: string;
}

export interface CreateIncidentRequest {
  title: string;
  category: string;
  description: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
}

export interface UpdateIncidentStatusRequest {
  status: IncidentStatus;
  admin_notes?: string | null;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  db: 'connected' | 'unreachable';
}

export interface ApiErrorResponse {
  error: string;
}
