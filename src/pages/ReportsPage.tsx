import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { BarChart3, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import { getDashboardData } from '../services/dashboardService';
import { PriorityBadge } from '../components/ui/Badge';
import { SkeletonDashboard } from '../components/ui/Skeleton';

export function ReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
  });

  if (isLoading || !data) return <SkeletonDashboard />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Reports & Analytics</h1>
        <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">Comprehensive IT service desk reporting</p>
      </div>

      {/* Trend */}
      <div className="card p-5">
        <h2 className="section-title mb-5">7-Day Ticket Volume Trend</h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data.ticketTrend} margin={{ top: 4, right: 0, left: -20, bottom: 0 }}>
            <defs>
              {['#3b82f6', '#ef4444', '#f59e0b', '#10b981'].map((color, i) => (
                <linearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.15} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Area type="monotone" dataKey="sr" name="Service Requests" stroke="#3b82f6" strokeWidth={2} fill="url(#g0)" />
            <Area type="monotone" dataKey="in" name="Incidents" stroke="#ef4444" strokeWidth={2} fill="url(#g1)" />
            <Area type="monotone" dataKey="cr" name="Change Requests" stroke="#f59e0b" strokeWidth={2} fill="url(#g2)" />
            <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={2} fill="url(#g3)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category Distribution */}
        <div className="card p-5">
          <h2 className="section-title mb-5">Category Distribution</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.categoryDistribution} layout="vertical" margin={{ top: 0, right: 16, left: 100, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={100} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" name="Tickets" radius={[0, 4, 4, 0]}>
                {data.categoryDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution Pie */}
        <div className="card p-5">
          <h2 className="section-title mb-5">Priority Distribution</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.priorityDistribution} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="count" nameKey="priority" paddingAngle={3}>
                {data.priorityDistribution.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {data.priorityDistribution.map(p => (
              <div key={p.priority} className="flex items-center justify-between">
                <PriorityBadge priority={p.priority} />
                <span className="text-sm font-medium text-secondary-700 dark:text-secondary-300">{p.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SLA Breach Analysis */}
      <div className="card p-5">
        <h2 className="section-title mb-5">SLA Breach Analysis by Priority</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {data.slaBreachByPriority.map(item => {
            const pct = item.total > 0 ? ((item.breached / item.total) * 100).toFixed(1) : '0';
            const isOk = item.breached === 0;
            return (
              <div key={item.priority} className={`rounded-xl p-4 border ${isOk ? 'bg-success-50 dark:bg-success-900/10 border-success-200 dark:border-success-800/30' : 'bg-error-50 dark:bg-error-900/10 border-error-200 dark:border-error-800/30'}`}>
                <div className="flex items-center justify-between mb-2">
                  <PriorityBadge priority={item.priority} />
                  {isOk ? <CheckCircle className="w-4 h-4 text-success-500" /> : <AlertTriangle className="w-4 h-4 text-error-500" />}
                </div>
                <div className={`text-2xl font-bold ${isOk ? 'text-success-700 dark:text-success-400' : 'text-error-700 dark:text-error-400'}`}>
                  {pct}%
                </div>
                <div className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
                  {item.breached} of {item.total} breached
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
