/**
 * dashboardService.ts
 *
 * Frontend-only dashboard data service using mock data.
 * BACKEND INTEGRATION: Replace with API calls.
 *
 * Expected backend endpoints:
 *   GET /api/dashboard                 - full dashboard data
 *   GET /api/dashboard/kpis            - KPI metrics
 *   GET /api/dashboard/trends?days=7   - ticket trend data
 *   GET /api/dashboard/workload        - engineer workload
 *   GET /api/dashboard/activity        - recent activity feed
 */

import { DashboardData } from '../types';
import dashboardData from '../data/dashboard.json';

const MOCK_DELAY = 500;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function getDashboardData(): Promise<DashboardData> {
  await delay(MOCK_DELAY);
  return dashboardData as unknown as DashboardData;
}

export async function getKPIs(): Promise<DashboardData['kpis']> {
  await delay(MOCK_DELAY);
  return dashboardData.kpis as unknown as DashboardData['kpis'];
}

export async function getTicketTrend(days = 7): Promise<DashboardData['ticketTrend']> {
  await delay(MOCK_DELAY);
  return dashboardData.ticketTrend.slice(-days);
}

export async function getEngineerWorkload(): Promise<DashboardData['engineerWorkload']> {
  await delay(MOCK_DELAY);
  return dashboardData.engineerWorkload as DashboardData['engineerWorkload'];
}

export async function getRecentActivity(): Promise<DashboardData['recentActivity']> {
  await delay(MOCK_DELAY);
  return dashboardData.recentActivity as DashboardData['recentActivity'];
}
