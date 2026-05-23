import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Ticket } from 'lucide-react';
import { getMyTickets } from '../../services/ticketService';
import { StatusBadge, TypeBadge, PriorityBadge, SLABadge } from '../../components/ui/Badge';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatRelativeTime } from '../../utils/format';
import { calculateSLAStatus } from '../../utils/sla';
import { useAuthStore } from '../../store/authStore';

export function MyTicketsPage() {
  const { user } = useAuthStore();

  const { data: tickets, isLoading } = useQuery({
    queryKey: ['my-tickets', user?.id],
    queryFn: () => getMyTickets(user!.id),
    enabled: !!user,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">My Tickets</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
            {tickets ? `${tickets.length} ticket${tickets.length !== 1 ? 's' : ''} submitted by you` : ''}
          </p>
        </div>
        <Link to="/tickets/new" className="btn-primary btn-sm">
          <Plus className="w-4 h-4" /> New Ticket
        </Link>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-4"><SkeletonTable rows={5} /></div>
        ) : !tickets?.length ? (
          <EmptyState
            icon={<Ticket className="w-8 h-8 text-secondary-400" />}
            title="No tickets yet"
            description="You haven't submitted any tickets. Create one to get started."
            action={<Link to="/tickets/new" className="btn-primary btn-sm">Create your first ticket</Link>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-900/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Ticket</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Priority</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden lg:table-cell">SLA</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden md:table-cell">Assigned To</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
                {tickets.map(ticket => (
                  <tr key={ticket.id} className="table-row-hover">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <TypeBadge type={ticket.type} />
                        <span className="font-mono text-xs font-medium text-secondary-700 dark:text-secondary-300">{ticket.ticketNumber}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/tickets/${ticket.id}`} className="text-sm font-medium text-secondary-900 dark:text-secondary-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1 max-w-xs block">
                        {ticket.title}
                      </Link>
                      <div className="text-xs text-secondary-400 mt-0.5">{ticket.category} · {ticket.subcategory}</div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={ticket.status} /></td>
                    <td className="px-4 py-3"><PriorityBadge priority={ticket.priority} /></td>
                    <td className="px-4 py-3 hidden lg:table-cell"><SLABadge status={calculateSLAStatus(ticket.sla)} /></td>
                    <td className="px-4 py-3 hidden md:table-cell text-sm text-secondary-600 dark:text-secondary-400">
                      {ticket.assignedToName ?? <span className="text-secondary-400 italic text-xs">Unassigned</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-secondary-500 dark:text-secondary-400">{formatRelativeTime(ticket.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
