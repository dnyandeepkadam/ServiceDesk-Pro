import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  Ticket, AlertTriangle, CheckCircle, Clock, Activity,
  Star, TrendingUp, TrendingDown, ExternalLink, Users
} from 'lucide-react';
import { getDashboardData } from '../services/dashboardService';
import { KPICard } from '../components/ui/KPICard';
import { StatusBadge, PriorityBadge, SLABadge } from '../components/ui/Badge';
import { SkeletonDashboard } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { formatRelativeTime } from '../utils/format';
import { useAuthStore } from '../store/authStore';

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  created: <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center"><Ticket className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" /></div>,
  assigned: <div className="w-7 h-7 bg-secondary-100 dark:bg-secondary-700 rounded-full flex items-center justify-center"><Users className="w-3.5 h-3.5 text-secondary-600 dark:text-secondary-300" /></div>,
  resolved: <div className="w-7 h-7 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center"><CheckCircle className="w-3.5 h-3.5 text-success-600 dark:text-success-400" /></div>,
  breached: <div className="w-7 h-7 bg-error-100 dark:bg-error-900/30 rounded-full flex items-center justify-center"><AlertTriangle className="w-3.5 h-3.5 text-error-600 dark:text-error-400" /></div>,
  commented: <div className="w-7 h-7 bg-warning-100 dark:bg-warning-900/30 rounded-full flex items-center justify-center"><Activity className="w-3.5 h-3.5 text-warning-600 dark:text-warning-400" /></div>,
  updated: <div className="w-7 h-7 bg-accent-100 dark:bg-accent-900/30 rounded-full flex items-center justify-center"><TrendingUp className="w-3.5 h-3.5 text-accent-600 dark:text-accent-400" /></div>,
};

export function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
    staleTime: 60_000,
  });

  if (isLoading) return <SkeletonDashboard />;
  if (error || !data) return <EmptyState title="Failed to load dashboard" description="Please refresh the page." />;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
            Welcome back, {user?.name.split(' ')[0]}. Here's what's happening.
          </p>
        </div>
        <Link to="/tickets/new" className="btn-primary btn-sm">
          <Ticket className="w-4 h-4" /> New Ticket
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard data={data.kpis.totalTickets} icon={<Ticket className="w-5 h-5" />} color="primary" />
        <KPICard data={data.kpis.openTickets} icon={<Clock className="w-5 h-5" />} color="warning" />
        <KPICard data={data.kpis.resolvedToday} icon={<CheckCircle className="w-5 h-5" />} color="success" />
        <KPICard data={data.kpis.slaBreached} icon={<AlertTriangle className="w-5 h-5" />} color="error" />
        <KPICard data={data.kpis.avgResolutionTime} icon={<Activity className="w-5 h-5" />} color="secondary" />
        <KPICard data={data.kpis.customerSatisfaction} icon={<Star className="w-5 h-5" />} color="accent" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Trend Chart */}
        <div className="xl:col-span-2 card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Ticket Volume Trend</h2>
              <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">Last 7 days</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.ticketTrend} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorIN" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid rgba(148,163,184,0.2)', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
              <Area type="monotone" dataKey="sr" name="Service Request" stroke="#3b82f6" strokeWidth={2} fill="url(#colorSR)" />
              <Area type="monotone" dataKey="cr" name="Change Request" stroke="#f59e0b" strokeWidth={2} fill="none" strokeDasharray="4 2" />
              <Area type="monotone" dataKey="in" name="Incident" stroke="#ef4444" strokeWidth={2} fill="url(#colorIN)" />
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={2} fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="card p-5">
          <div className="mb-5">
            <h2 className="section-title">By Category</h2>
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">All time distribution</p>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={data.categoryDistribution}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                dataKey="count"
                nameKey="category"
                paddingAngle={2}
              >
                {data.categoryDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-3">
            {data.categoryDistribution.slice(0, 5).map(cat => (
              <div key={cat.category} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat.color }} />
                  <span className="text-secondary-600 dark:text-secondary-400 truncate max-w-[120px]">{cat.category}</span>
                </div>
                <span className="font-medium text-secondary-800 dark:text-secondary-200">{cat.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Status Distribution */}
        <div className="card p-5">
          <h2 className="section-title mb-5">Status Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.statusDistribution} layout="vertical" margin={{ top: 0, right: 16, left: 60, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis dataKey="status" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={60} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {data.statusDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Engineer Workload */}
        <div className="card p-5">
          <h2 className="section-title mb-5">Engineer Workload</h2>
          <div className="space-y-3">
            {data.engineerWorkload.map(eng => (
              <div key={eng.id} className="group">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-primary-700 dark:text-primary-400">
                        {eng.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{eng.name.split(' ')[0]}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-secondary-500 dark:text-secondary-400">
                    <span>{eng.assigned} open</span>
                    <span className="text-success-600 dark:text-success-400">{eng.resolved} resolved</span>
                    {eng.breached > 0 && <span className="text-error-600 dark:text-error-400">{eng.breached} breached</span>}
                  </div>
                </div>
                <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-1.5">
                  <div
                    className="h-1.5 bg-primary-500 rounded-full"
                    style={{ width: `${Math.min((eng.assigned / 20) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SLA Breach by Priority */}
        <div className="card p-5">
          <h2 className="section-title mb-5">SLA Breach by Priority</h2>
          <div className="space-y-4">
            {data.slaBreachByPriority.map(item => {
              const pct = item.total > 0 ? (item.breached / item.total) * 100 : 0;
              const color = item.priority === 'Critical' ? 'bg-red-700' : item.priority === 'High' ? 'bg-error-500' : item.priority === 'Medium' ? 'bg-warning-500' : 'bg-success-500';
              return (
                <div key={item.priority}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <PriorityBadge priority={item.priority} />
                    </div>
                    <span className="text-xs text-secondary-500 dark:text-secondary-400">{item.breached}/{item.total}</span>
                  </div>
                  <div className="w-full bg-secondary-100 dark:bg-secondary-700 rounded-full h-2">
                    <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-right text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{pct.toFixed(0)}% breach rate</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title">Recent Activity</h2>
          <Link to="/tickets" className="text-xs text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
            View all <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
        <div className="space-y-3">
          {data.recentActivity.map(activity => (
            <div key={activity.id} className="flex items-start gap-3 group">
              <div className="flex-shrink-0 mt-0.5">{ACTIVITY_ICONS[activity.type] ?? ACTIVITY_ICONS.updated}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    to={`/tickets/${activity.ticketId}`}
                    className="text-xs font-mono font-medium text-primary-600 dark:text-primary-400 hover:underline"
                  >
                    {activity.ticketNumber}
                  </Link>
                  <span className="text-sm text-secondary-700 dark:text-secondary-300 truncate">{activity.description}</span>
                </div>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-secondary-400 dark:text-secondary-500">
                  <span>{activity.actor}</span>
                  <span>·</span>
                  <span>{formatRelativeTime(activity.timestamp)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
