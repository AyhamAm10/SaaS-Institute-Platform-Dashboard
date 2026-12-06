/**
 * System-wide user roles.
 */
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  INSTITUTE_ADMIN = 'INSTITUTE_ADMIN',
  REGISTRAR = 'REGISTRAR',
  DATA_ENTRY = 'DATA_ENTRY',
  ACCOUNTANT = 'ACCOUNTANT',
  SUPERVISOR = 'SUPERVISOR',
  TEACHER = 'TEACHER',
  FAMILY = 'FAMILY',
  STUDENT = 'STUDENT',
}

/**
 * Basic sanitized user record returned from auth endpoints.
 */
export interface SafeUser {
  id: number;
  instituteId: number;
  fullName: string;
  phone: string;
  role: UserRole | string;
  /** On the default password: the dashboard asks for a new one before anything else. */
  mustChangePassword?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

/**
 * Institute details associated with a user profile.
 */
export interface InstituteInfo {
  id: number;
  code?: string;
  name: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
  phone?: string | null;
  address?: string | null;
  /** IANA time zone of the institute ("today", attendance times). */
  timezone?: string | null;
}

/**
 * Full user profile with institute details (from GET /auth/me).
 */
export interface UserProfile extends SafeUser {
  institute: InstituteInfo;
  /** Permissions of the role, decided by the server (role.md §8.6). */
  permissions?: string[];
}

/**
 * Login payload credentials.
 */
export interface LoginCredentials {
  phone: string;
  password: string;
  /** Needed only when the same phone + password exist in several institutes. */
  instituteCode?: string;
}

/** Body of POST /auth/change-password. */
export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

/**
 * Response from POST /auth/login for Web client (tokens delivered via HttpOnly cookies).
 */
export interface WebAuthResponse {
  user: SafeUser;
}

/**
 * Response from POST /auth/refresh for Web client.
 */
export interface RefreshResponse {
  message: string;
}

/**
 * Standard API error response shape.
 */
export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/**
 * Standard Paginated Response Envelope
 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
