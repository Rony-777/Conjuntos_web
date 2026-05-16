/**
 * Contratos de la API (request/response). Frontend y backend dependen de esto
 * para mantener un único origen de verdad sobre los endpoints.
 */
import type { Rol } from './enums.js';
import type { Usuario } from './types.js';

/** Envoltura estándar de listados paginados. */
export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  /** Incluir registros con soft-delete (solo superadmin). */
  includeDeleted?: boolean;
}

/* ----------------------------- Auth ----------------------------- */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  nombre: string;
  rol: Rol;
  conjuntoId: string | null;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface RefreshRequest {
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export type MeResponse = Usuario;

/* --------------------------- Endpoints --------------------------- */

export const API_ROUTES = {
  auth: {
    login: '/auth/login',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    me: '/auth/me',
    forgotPassword: '/auth/forgot-password',
  },
  conjuntos: '/conjuntos',
  usuarios: '/usuarios',
  torres: '/torres',
  apartamentos: '/apartamentos',
  propietarios: '/propietarios',
  inquilinos: '/inquilinos',
  visitas: '/visitas',
  vehiculos: '/vehiculos',
  parqueaderos: '/parqueaderos',
  comunicados: '/comunicados',
  pqrs: '/pqrs',
  paqueteria: '/paqueteria',
  incidentes: '/incidentes',
  logs: '/logs',
} as const;
