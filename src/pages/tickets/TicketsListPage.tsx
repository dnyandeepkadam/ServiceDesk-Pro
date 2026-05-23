import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Plus, Search, Filter, ChevronDown, ChevronUp, ChevronsUpDown,
  RefreshCw, Download, Eye, ChevronLeft, ChevronRight
} from 'lucide-react';
import { getTickets } from '../../services/ticketService';
import { Ticket, TicketFilters, TicketStatus, TicketType, Priority } from '../../types';
import { StatusBadge, TypeBadge, PriorityBadge, SLABadge } from '../../components/ui/Badge';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { formatDateTime } from '../../utils/format';
import { calculateSLAStatus } from '../../utils/sla';
import { ALL_STATUSES, ALL_PRIORITIES, ALL_TYPES } from '../../utils/ticket';
import { useAuthStore } from '../../store/authStore';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export function TicketsListPage() {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<TicketFilters>({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') ? [searchParams.get('type') as TicketType] : [],
    status: [],
    priority: [],
  });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const search = searchParams.get('search');
    const type = searchParams.get('type');
    if (search || type) {
      setFilters(prev => ({
        ...prev,
        search: search || prev.search,
        type: type ? [type as TicketType] : prev.type,
      }));
      setSearchParams({});
    }
  }, []);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tickets', filters, page, pageSize, sortField, sortDir],
    queryFn: () => getTickets(filters, page, pageSize, sortField, sortDir),
    staleTime: 30_000,
  });

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const toggleFilter = <T extends string>(key: keyof TicketFilters, value: T) => {
    setFilters(prev => {
      const arr = (prev[key] as T[] | undefined) ?? [];
      return {
        ...prev,
        [key]: arr.includes(value) ? arr.filter(x => x !== value) : [...arr, value],
      };
    });
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ search: '', type: [], status: [], priority: [] });
    setPage(1);
  };

  const hasFilters = !!filters.search || (filters.type?.length ?? 0) > 0 || (filters.status?.length ?? 0) > 0 || (filters.priority?.length ?? 0) > 0;

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return <ChevronsUpDown className="w-3.5 h-3.5 text-secondary-400" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-primary-600" /> : <ChevronDown className="w-3.5 h-3.5 text-primary-600" />;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Tickets</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
            {data ? `${data.total} tickets total` : 'Loading...'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => refetch()}
            className="btn-secondary btn-sm"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link to="/tickets/new" className="btn-primary btn-sm">
            <Plus className="w-4 h-4" /> New Ticket
          </Link>
        </div>
      </div>

      {/* Search + Filters Bar */}
      <div className="card p-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search by ID, title, or requester..."
              value={filters.search ?? ''}
              onChange={e => { setFilters(prev => ({ ...prev, search: e.target.value })); setPage(1); }}
              className="input pl-9 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFiltersOpen(p => !p)}
              className={`btn-secondary btn-sm gap-2 ${filtersOpen ? 'bg-secondary-100 dark:bg-secondary-700' : ''}`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {hasFilters && <span className="w-2 h-2 bg-primary-600 rounded-full" />}
            </button>
            {hasFilters && (
              <button onClick={clearFilters} className="text-xs text-error-600 dark:text-error-400 hover:underline">
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Filter panels */}
        {filtersOpen && (
          <div className="mt-3 pt-3 border-t border-secondary-200 dark:border-secondary-700 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 block">Type</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_TYPES.map(t => (
                  <button
                    key={t}
                    onClick={() => toggleFilter('type', t)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${(filters.type ?? []).includes(t) ? 'bg-primary-600 text-white border-primary-600' : 'border-secondary-300 dark:border-secondary-600 text-secondary-600 dark:text-secondary-400 hover:border-primary-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 block">Status</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STATUSES.map(s => (
                  <button
                    key={s}
                    onClick={() => toggleFilter('status', s)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${(filters.status ?? []).includes(s) ? 'bg-primary-600 text-white border-primary-600' : 'border-secondary-300 dark:border-secondary-600 text-secondary-600 dark:text-secondary-400 hover:border-primary-400'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-secondary-500 dark:text-secondary-400 mb-2 block">Priority</label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_PRIORITIES.map(p => (
                  <button
                    key={p}
                    onClick={() => toggleFilter('priority', p)}
                    className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${(filters.priority ?? []).includes(p) ? 'bg-primary-600 text-white border-primary-600' : 'border-secondary-300 dark:border-secondary-600 text-secondary-600 dark:text-secondary-400 hover:border-primary-400'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-secondary-200 dark:border-secondary-700 bg-secondary-50 dark:bg-secondary-900/50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                  <button onClick={() => handleSort('ticketNumber')} className="flex items-center gap-1 hover:text-secondary-800 dark:hover:text-secondary-200">
                    ID <SortIcon field="ticketNumber" />
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                  <button onClick={() => handleSort('title')} className="flex items-center gap-1 hover:text-secondary-800 dark:hover:text-secondary-200">
                    Title <SortIcon field="title" />
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                  <button onClick={() => handleSort('status')} className="flex items-center gap-1 hover:text-secondary-800 dark:hover:text-secondary-200">
                    Status <SortIcon field="status" />
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide">
                  <button onClick={() => handleSort('priority')} className="flex items-center gap-1 hover:text-secondary-800 dark:hover:text-secondary-200">
                    Priority <SortIcon field="priority" />
                  </button>
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden lg:table-cell">SLA</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden xl:table-cell">Assigned To</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide hidden lg:table-cell">
                  <button onClick={() => handleSort('createdAt')} className="flex items-center gap-1 hover:text-secondary-800 dark:hover:text-secondary-200">
                    Created <SortIcon field="createdAt" />
                  </button>
                </th>
                <th className="px-4 py-3 text-xs font-semibold text-secondary-500 dark:text-secondary-400 uppercase tracking-wide text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-100 dark:divide-secondary-700/50">
              {isLoading ? (
                <tr><td colSpan={9} className="p-4"><SkeletonTable rows={8} /></td></tr>
              ) : !data?.data.length ? (
                <tr><td colSpan={9}><EmptyState title="No tickets found" description="Try adjusting your filters or create a new ticket." /></td></tr>
              ) : (
                data.data.map(ticket => (
                  <TicketRow key={ticket.id} ticket={ticket} />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data && data.total > 0 && (
          <div className="px-4 py-3 border-t border-secondary-200 dark:border-secondary-700 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm text-secondary-500 dark:text-secondary-400">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={e => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="input py-1 w-16 text-sm"
              >
                {PAGE_SIZE_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
              <span className="ml-2">
                {((page - 1) * pageSize) + 1}–{Math.min(page * pageSize, data.total)} of {data.total}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary btn-sm p-1.5 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(data.totalPages, 5) }, (_, i) => {
                const pg = Math.max(1, Math.min(page - 2, data.totalPages - 4)) + i;
                return (
                  <button
                    key={pg}
                    onClick={() => setPage(pg)}
                    className={`btn-sm w-8 h-8 p-0 text-xs font-medium rounded-lg ${pg === page ? 'bg-primary-600 text-white' : 'btn-secondary'}`}
                  >
                    {pg}
                  </button>
                );
              })}
              <button
                onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
                className="btn-secondary btn-sm p-1.5 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TicketRow({ ticket }: { ticket: Ticket }) {
  const slaStatus = calculateSLAStatus(ticket.sla);

  return (
    <tr className="table-row-hover">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <TypeBadge type={ticket.type} />
          <span className="font-mono text-xs font-medium text-secondary-800 dark:text-secondary-200">{ticket.ticketNumber}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <Link
          to={`/tickets/${ticket.id}`}
          className="text-sm font-medium text-secondary-900 dark:text-secondary-100 hover:text-primary-600 dark:hover:text-primary-400 transition-colors line-clamp-1 max-w-xs"
        >
          {ticket.title}
        </Link>
        <div className="text-xs text-secondary-400 dark:text-secondary-500 mt-0.5">{ticket.createdByName} · {ticket.department}</div>
      </td>
      <td className="px-4 py-3 hidden md:table-cell">
        <div className="text-xs text-secondary-600 dark:text-secondary-400">{ticket.category}</div>
        <div className="text-xs text-secondary-400 dark:text-secondary-500">{ticket.subcategory}</div>
      </td>
      <td className="px-4 py-3">
        <StatusBadge status={ticket.status} />
      </td>
      <td className="px-4 py-3">
        <PriorityBadge priority={ticket.priority} />
      </td>
      <td className="px-4 py-3 hidden lg:table-cell">
        <SLABadge status={slaStatus} />
      </td>
      <td className="px-4 py-3 hidden xl:table-cell">
        <span className="text-sm text-secondary-600 dark:text-secondary-400">
          {ticket.assignedToName ?? <span className="text-secondary-400 dark:text-secondary-500 italic">Unassigned</span>}
        </span>
      </td>
      <td className="px-4 py-3 hidden lg:table-cell text-xs text-secondary-500 dark:text-secondary-400">
        {formatDateTime(ticket.createdAt)}
      </td>
      <td className="px-4 py-3 text-right">
        <Link
          to={`/tickets/${ticket.id}`}
          className="btn-ghost btn-sm p-1.5 rounded-lg inline-flex"
          title="View details"
        >
          <Eye className="w-4 h-4" />
        </Link>
      </td>
    </tr>
  );
}
