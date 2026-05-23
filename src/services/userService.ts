/**
 * userService.ts
 *
 * Frontend-only user service using mock data.
 * BACKEND INTEGRATION: Replace with API calls.
 *
 * Expected backend endpoints:
 *   GET  /api/users               - list all users
 *   GET  /api/users/engineers      - list admin/engineer users
 *   GET  /api/users/:id           - get user by id
 *   PATCH /api/users/:id          - update user profile
 */

import { User } from '../types';
import usersData from '../data/users.json';

const MOCK_DELAY = 300;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getAllUsers(): Promise<User[]> {
  await delay(MOCK_DELAY);
  return usersData.users.map(u => ({ ...u, role: u.role as 'admin' | 'employee' }));
}

export async function getEngineers(): Promise<User[]> {
  await delay(MOCK_DELAY);
  return usersData.users
    .filter(u => u.role === 'admin')
    .map(u => ({ ...u, role: 'admin' as const }));
}

export async function getUserById(id: string): Promise<User | null> {
  await delay(MOCK_DELAY);
  const user = usersData.users.find(u => u.id === id);
  if (!user) return null;
  return { ...user, role: user.role as 'admin' | 'employee' };
}

export function getDepartments(): string[] {
  return usersData.departments;
}

export function getLocations(): string[] {
  return usersData.locations;
}
