import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Sun, Moon, Bell, Search, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { logout } from '../services/authService';
import { notify } from '../store/notificationStore';

interface HeaderProps {
  onMenuToggle: () => void;
  title?: string;
}

export function Header({ onMenuToggle, title }: HeaderProps) {
  const { user, logout: logoutStore } = useAuthStore();
  const { isDark, toggle } = useThemeStore();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    logoutStore();
    notify('info', 'Signed out', 'You have been signed out successfully.');
    navigate('/login');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/tickets?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 z-10 bg-white dark:bg-secondary-800 border-b border-secondary-200 dark:border-secondary-700 flex items-center px-4 gap-4">
      {/* Mobile menu button */}
      <button
        onClick={onMenuToggle}
        className="lg:hidden btn-ghost btn-sm p-2 rounded-lg"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      {title && (
        <h1 className="text-base font-semibold text-secondary-800 dark:text-secondary-200 hidden sm:block">
          {title}
        </h1>
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="input pl-9 py-1.5 text-sm h-9 bg-secondary-50 dark:bg-secondary-900 border-secondary-200 dark:border-secondary-700"
          />
        </div>
      </form>

      <div className="flex items-center gap-1 ml-auto">
        {/* Theme toggle */}
        <button
          onClick={toggle}
          className="btn-ghost p-2 rounded-lg"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <button className="btn-ghost p-2 rounded-lg relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error-500 rounded-full" />
        </button>

        {/* Profile */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileOpen(p => !p)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center">
              <span className="text-xs font-semibold text-white">
                {user?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-medium text-secondary-800 dark:text-secondary-200 leading-tight">{user?.name}</div>
              <div className="text-xs text-secondary-500 dark:text-secondary-400 leading-tight capitalize">{user?.role}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-secondary-400" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-1 w-52 card shadow-lg py-1 z-50 animate-fade-in">
              <div className="px-3 py-2 border-b border-secondary-100 dark:border-secondary-700 mb-1">
                <div className="text-xs font-semibold text-secondary-900 dark:text-secondary-100">{user?.name}</div>
                <div className="text-xs text-secondary-500 dark:text-secondary-400">{user?.email}</div>
              </div>
              <button className="flex items-center gap-2 w-full px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                <User className="w-4 h-4" /> Profile
              </button>
              <button className="flex items-center gap-2 w-full px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors">
                <Settings className="w-4 h-4" /> Settings
              </button>
              <div className="border-t border-secondary-100 dark:border-secondary-700 my-1" />
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full px-3 py-2 text-sm text-error-600 dark:text-error-400 hover:bg-error-50 dark:hover:bg-error-900/20 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
