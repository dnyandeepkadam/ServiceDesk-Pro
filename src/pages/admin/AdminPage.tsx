import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users, Ticket, AlertTriangle, Clock, Settings, Eye,
  UserCheck, RefreshCw, Filter, ChevronDown
} from 'lucide-react';
import { getTickets } from '../../services/ticketService';
import { getEngineers } from '../../services/userService';
import { getDashboardData } from '../../services/dashboardService';
import { updateTicket } from '../../services/ticketService';
import { StatusBadge, TypeBadge, PriorityBadge, SLABadge } from '../../components/ui/Badge';
import { SkeletonTable, SkeletonCard } from '../../components/ui/Skeleton';
import { formatDateTime } from '../../utils/format';
import { calculateSLAStatus } from '../../utils/sla';
import { ALL_STATUSES } from '../../utils/ticket';
import { Ticket as TicketType, TicketStatus } from '../../types';
import { notify } from '../../store/notificationStore';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export function AdminPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<TicketStatus | ''>('');
  const [page, setPage] = useState(1);

  const { data: ticketsData, isLoading: loadingTickets, refetch } = useQuery({
    queryKey: ['admin-tickets', statusFilter, page],
    queryFn: () => getTickets(
      statusFilter ? { status: [statusFilter] } : {},
      page,
      15,
      'createdAt',
      'desc'
    ),
  });

  const { data: engineers, isLoading: loadingEngineers } = useQuery({
    queryKey: ['engineers'],
    queryFn: getEngineers,
  });

  const { data: dashboard } = useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardData,
  });

  const assignMutation = useMutation({
    mutationFn: ({ ticketId, engineerId }: { ticketId: string; engineerId: string }) =>
      updateTicket(ticketId, { status: 'Assigned' } as any),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-tickets'] });
      notify('success', 'Ticket assigned successfully');
    },
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Admin Panel</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">Manage and monitor all IT service tickets</p>
        </div>
        <button onClick={() => refetch()} className="btn-secondary btn-sm">
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {dashboard ? (
          <>
            <QuickStat
              icon={<Ticket className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
              label="Open Tickets"
              value={String(dashboard.kpis.openTickets.value)}
              color="primary"
            />
            <QuickStat
              icon={<AlertTriangle className="w-5 h-5 text-error-600 dark:text-error-400" />}
              label="SLA Breached"
              value={String(dashboard.kpis.slaBreached.value)}
              color="error"
            />
            <QuickStat
              icon={<Clock className="w-5 h-5 text-warning-600 dark:text-warning-400" />}
              label="Avg Resolution"
              value={`${dashboard.kpis.avgResolutionTime.value}h`}
              color="warning"
            />
            <QuickStat
              icon={<UserCheck className="w-5 h-5 text-success-600 dark:text-success-400" />}
              label="Resolved Today"
              value={String(dashboard.kpis.resolvedToday.value)}
              color="success"
            />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
        )}
      </div>

      {/* Engineer Workload Chart */}
      {dashboard && (
        <div className="card p-5">
          <h2 className="section-title mb-4">Engineer Workload</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={dashboard.engineerWorkload} margin={{ top: 0, right: 16, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="name" tickFormatter={(n: string) => n.split(' ')[0]} tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="assigned" name="Assigned" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="resolved" name="Resolved" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="breached" name="Breached" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          {/* Engineer table */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-secondary-200 dark:border-secondary-700">
                  <th className="text-left pb-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase">Engineer</th>
                  <th className="text-right pb-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase">Assigned</th>
                  <th className="text-right pb-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase">Resolved</th>
                  <th className="text-right pb-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase">Breached</th>
                  <th className="text-right pb-2 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase">Avg (hrs)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
                {dashboard.engineerWorkload.map(eng => (
                  <tr key={eng.id} className="table-row-hover">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-primary-700 dark:text-primary-400">
                            {eng.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <span className="font-medium text-secondary-800 dark:text-secondary-200">{eng.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-right font-medium text-secondary-700 dark:text-secondary-300">{eng.assigned}</td>
                    <td className="py-2.5 text-right font-medium text-success-600 dark:text-success-400">{eng.resolved}</td>
                    <td className="py-2.5 text-right font-medium text-error-600 dark:text-error-400">{eng.breached}</td>
                    <td className="py-2.5 text-right text-secondary-500 dark:text-secondary-400">{eng.avgResolutionHours}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Tickets Table */}
      <div className="card overflow-hidden">
        <div className="p-4 border-b border-secondary-200 dark:border-secondary-700 flex items-center justify-between gap-3">
          <h2 className="section-title">All Tickets</h2>
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value as TicketStatus | ''); setPage(1); }}
              className="input text-sm py-1.5 w-44"
            >
              <option value="">All Statuses</option>
              {ALL_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-900/50">
                {['Ticket ID', 'Title', 'Type', 'Status', 'Priority', 'SLA', 'Assigned To', 'Created', 'Resolved', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
              {loadingTickets ? (
                <tr><td colSpan={10} className="p-4"><SkeletonTable rows={8} /></td></tr>
              ) : (
                ticketsData?.data.map(ticket => (
                  <AdminTicketRow key={ticket.id} ticket={ticket} engineers={engineers ?? []} />
                ))
              )}
            </tbody>
          </table>
        </div>

        {ticketsData && (
          <div className="px-4 py-3 border-t border-secondary-200 dark:border-secondary-700 flex items-center justify-between">
            <span className="text-xs text-secondary-500">
              Showing {ticketsData.data.length} of {ticketsData.total} tickets
            </span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="btn-secondary btn-sm px-2 disabled:opacity-40">Prev</button>
              <span className="text-xs text-secondary-500 px-2">{page} / {ticketsData.totalPages}</span>
              <button onClick={() => setPage(p => Math.min(ticketsData.totalPages, p + 1))} disabled={page >= ticketsData.totalPages} className="btn-secondary btn-sm px-2 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuickStat({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <div className={`p-2.5 rounded-lg bg-${color}-50 dark:bg-${color}-900/20 flex-shrink-0`}>{icon}</div>
      <div>
        <div className="text-xl font-bold text-secondary-900 dark:text-secondary-100">{value}</div>
        <div className="text-xs text-secondary-500 dark:text-secondary-400">{label}</div>
      </div>
    </div>
  );
}

function AdminTicketRow({ ticket, engineers }: { ticket: TicketType; engineers: any[] }) {
  const qc = useQueryClient();
  const [showAssign, setShowAssign] = useState(false);

  const handleAssign = async (engId: string, engName: string) => {
    await updateTicket(ticket.id, { status: ticket.status === 'New' ? 'Assigned' : ticket.status } as any);
    qc.invalidateQueries({ queryKey: ['admin-tickets'] });
    notify('success', `Ticket assigned to ${engName}`);
    setShowAssign(false);
  };

  return (
    <tr className="table-row-hover">
      <td className="px-4 py-3 font-mono text-xs font-medium text-secondary-700 dark:text-secondary-300">{ticket.ticketNumber}</td>
      <td className="px-4 py-3 max-w-xs">
        <Link to={`/tickets/${ticket.id}`} className="text-sm font-medium text-secondary-900 dark:text-secondary-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1">
          {ticket.title}
        </Link>
      </td>
      <td className="px-4 py-3"><TypeBadge type={ticket.type} /></td>
      <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
      <td className="px-4 py-3"><PriorityBadge priority={ticket.priority} /></td>
      <td className="px-4 py-3"><SLABadge status={calculateSLAStatus(ticket.sla)} /></td>
      <td className="px-4 py-3">
        <div className="relative">
          <button
            onClick={() => setShowAssign(p => !p)}
            className="text-xs text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-1"
          >
            {ticket.assignedToName ?? <span className="italic text-secondary-400">Unassigned</span>}
            <ChevronDown className="w-3 h-3" />
          </button>
          {showAssign && (
            <div className="absolute left-0 top-full mt-1 w-48 card shadow-lg py-1 z-20">
              {engineers.map(eng => (
                <button
                  key={eng.id}
                  onClick={() => handleAssign(eng.id, eng.name)}
                  className="flex items-center gap-2 w-full px-3 py-2 text-xs text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700"
                >
                  {eng.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </td>
      <td className="px-4 py-3 text-xs text-secondary-500 dark:text-secondary-400 whitespace-nowrap">{formatDateTime(ticket.createdAt)}</td>
      <td className="px-4 py-3 text-xs text-secondary-500 dark:text-secondary-400 whitespace-nowrap">
        {ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : '—'}
      </td>
      <td className="px-4 py-3">
        <Link to={`/tickets/${ticket.id}`} className="btn-ghost btn-sm p-1.5 rounded-lg inline-flex">
          <Eye className="w-4 h-4" />
        </Link>
      </td>
    </tr>
  );
}
