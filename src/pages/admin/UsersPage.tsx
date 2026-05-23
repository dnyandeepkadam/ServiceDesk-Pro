import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Users, UserCheck, Mail, Phone, MapPin, Building2, Shield } from 'lucide-react';
import { getAllUsers } from '../../services/userService';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { User } from '../../types';

export function UsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'employee'>('all');

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: getAllUsers,
  });

  const filtered = users?.filter(u => {
    const matchSearch = !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || u.department.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Users & Engineers</h1>
          <p className="text-sm text-secondary-500 dark:text-secondary-400 mt-0.5">
            {users ? `${users.length} registered users` : ''}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card p-3 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input
            type="text"
            placeholder="Search by name, email, or department..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-9 text-sm"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'admin', 'employee'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`btn-sm px-3 rounded-full capitalize text-xs font-medium transition-colors ${roleFilter === r ? 'bg-primary-600 text-white' : 'btn-secondary'}`}
            >
              {r === 'all' ? 'All' : r === 'admin' ? 'Engineers' : 'Employees'}
            </button>
          ))}
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-primary-50 dark:bg-primary-900/20">
            <Users className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
              {users?.filter(u => u.role === 'employee').length ?? 0}
            </div>
            <div className="text-xs text-secondary-500">Employees</div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-success-50 dark:bg-success-900/20">
            <UserCheck className="w-5 h-5 text-success-600 dark:text-success-400" />
          </div>
          <div>
            <div className="text-xl font-bold text-secondary-900 dark:text-secondary-100">
              {users?.filter(u => u.role === 'admin').length ?? 0}
            </div>
            <div className="text-xs text-secondary-500">IT Engineers</div>
          </div>
        </div>
      </div>

      {/* Users grid */}
      {isLoading ? (
        <div className="card p-4"><SkeletonTable rows={6} /></div>
      ) : !filtered?.length ? (
        <EmptyState title="No users found" description="Try adjusting your search or filters." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(u => <UserCard key={u.id} user={u} />)}
        </div>
      )}
    </div>
  );
}

function UserCard({ user }: { user: User }) {
  const isAdmin = user.role === 'admin';
  return (
    <div className="card p-5 hover:shadow-card-hover transition-shadow">
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${isAdmin ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-secondary-100 dark:bg-secondary-700'}`}>
          <span className={`text-sm font-bold ${isAdmin ? 'text-primary-700 dark:text-primary-400' : 'text-secondary-700 dark:text-secondary-300'}`}>
            {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-secondary-900 dark:text-secondary-100 truncate">{user.name}</span>
            {isAdmin && (
              <span className="flex-shrink-0 inline-flex items-center gap-0.5 text-xs px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 font-medium">
                <Shield className="w-3 h-3" /> IT
              </span>
            )}
          </div>
          <div className="text-xs text-secondary-500 dark:text-secondary-400 truncate">{user.title}</div>
        </div>
        <span className={`flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-medium capitalize ${user.isActive ? 'bg-success-100 dark:bg-success-900/30 text-success-700 dark:text-success-400' : 'bg-error-100 dark:bg-error-900/30 text-error-700 dark:text-error-400'}`}>
          {user.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400">
          <Mail className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{user.email}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400">
          <Building2 className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{user.department}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{user.location}</span>
        </div>
        {user.phone && (
          <div className="flex items-center gap-2 text-xs text-secondary-500 dark:text-secondary-400">
            <Phone className="w-3.5 h-3.5 flex-shrink-0" />
            <span>{user.phone}</span>
          </div>
        )}
      </div>
    </div>
  );
}
