/**
 * authService.ts
 *
 * Frontend-only authentication service using mock data.
 * BACKEND INTEGRATION: Replace the mock logic in each function with
 * actual API calls to your authentication endpoints.
 *
 * Expected backend endpoints:
 *   POST /api/auth/login        - { email, password } => { token, user }
 *   POST /api/auth/logout       - Authorization header => 200 OK
 *   GET  /api/auth/me           - Authorization header => { user }
 *   POST /api/auth/refresh      - { refreshToken } => { token }
 *   POST /api/auth/forgot-password - { email } => 200 OK
 *   POST /api/auth/reset-password  - { token, password } => 200 OK
 */

import { AuthUser, LoginCredentials } from '../types';
import usersData from '../data/users.json';

const TOKEN_KEY = 'itsm_auth_token';
const USER_KEY = 'itsm_auth_user';

const MOCK_DELAY = 600; // ms to simulate network latency

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  await delay(MOCK_DELAY);

  const user = usersData.users.find(
    u => u.email === credentials.email && (u as any).password === credentials.password
  );

  if (!user) {
    throw new Error('Invalid email or password. Please check your credentials and try again.');
  }

  if (!user.isActive) {
    throw new Error('Your account has been disabled. Please contact IT support.');
  }

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as 'admin' | 'employee',
    department: user.department,
    location: user.location,
    title: user.title,
  };

  const mockToken = btoa(JSON.stringify({ userId: user.id, exp: Date.now() + 86400000 }));
  localStorage.setItem(TOKEN_KEY, mockToken);
  localStorage.setItem(USER_KEY, JSON.stringify(authUser));

  return authUser;
}

export async function logout(): Promise<void> {
  await delay(200);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getCurrentUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken() && !!getCurrentUser();
}

export async function sendForgotPasswordEmail(email: string): Promise<void> {
  await delay(MOCK_DELAY);
  const user = usersData.users.find(u => u.email === email);
  if (!user) {
    // Silent failure for security (don't reveal if email exists)
    return;
  }
  // BACKEND: POST /api/auth/forgot-password with { email }
  console.info('[Auth] Forgot password email simulated for:', email);
}
