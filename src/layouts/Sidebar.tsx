import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, Plus, Settings, Users,
  ChevronDown, ChevronRight, Shield, Activity,
  Layers, LogOut, HelpCircle, BarChart3, X, Menu
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { logout } from '../services/authService';
import { notify } from '../store/notificationStore';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
  badge?: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
  {
    label: 'Tickets', path: '/tickets', icon: <Ticket className="w-4 h-4" />,
    children: [
      { label: 'All Tickets', path: '/tickets', icon: <Layers className="w-4 h-4" /> },
      { label: 'My Tickets', path: '/tickets/my', icon: <Ticket className="w-4 h-4" /> },
      { label: 'Incidents', path: '/tickets?type=IN', icon: <Activity className="w-4 h-4" /> },
      { label: 'Change Requests', path: '/tickets?type=CR', icon: <Shield className="w-4 h-4" /> },
    ]
  },
  { label: 'Create Ticket', path: '/tickets/new', icon: <Plus className="w-4 h-4" /> },
  { label: 'Reports', path: '/reports', icon: <BarChart3 className="w-4 h-4" />, adminOnly: true },
  { label: 'Admin Panel', path: '/admin', icon: <Settings className="w-4 h-4" />, adminOnly: true },
  { label: 'Users', path: '/admin/users', icon: <Users className="w-4 h-4" />, adminOnly: true },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout: logoutStore } = useAuthStore();
  const navigate = useNavigate();
  const [expandedItems, setExpandedItems] = useState<string[]>(['Tickets']);
  const isAdmin = user?.role === 'admin';

  const handleLogout = async () => {
    await logout();
    logoutStore();
    notify('info', 'Signed out', 'You have been signed out successfully.');
    navigate('/login');
  };

  const toggleExpand = (label: string) => {
    setExpandedItems(prev =>
      prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]
    );
  };

  const filteredItems = navItems.filter(item => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed top-0 left-0 h-full z-30 flex flex-col bg-white dark:bg-secondary-800
          border-r border-secondary-200 dark:border-secondary-700 shadow-sidebar
          transition-transform duration-300 ease-in-out
          w-64
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-4 border-b border-secondary-200 dark:border-secondary-700 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <HelpCircle className="w-4.5 h-4.5 text-white" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <div className="text-sm font-bold text-secondary-900 dark:text-secondary-100 leading-tight">ServiceDesk</div>
              <div className="text-xs text-secondary-500 dark:text-secondary-400 leading-tight">Pro ITSM</div>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden btn-ghost btn-sm p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-0.5">
          {filteredItems.map(item => (
            <NavItemComponent
              key={item.label}
              item={item}
              isExpanded={expandedItems.includes(item.label)}
              onToggle={toggleExpand}
              onNavClick={onClose}
            />
          ))}
        </nav>

        {/* User Profile */}
        <div className="flex-shrink-0 p-3 border-t border-secondary-200 dark:border-secondary-700">
          <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary-100 dark:hover:bg-secondary-700 transition-colors cursor-pointer group">
            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-semibold text-white">
                {user?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-medium text-secondary-900 dark:text-secondary-100 truncate">{user?.name}</div>
              <div className="text-xs text-secondary-500 dark:text-secondary-400 truncate capitalize">{user?.role}</div>
            </div>
            <button
              onClick={handleLogout}
              className="opacity-0 group-hover:opacity-100 text-secondary-400 hover:text-error-500 transition-all"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function NavItemComponent({
  item, isExpanded, onToggle, onNavClick
}: {
  item: NavItem;
  isExpanded: boolean;
  onToggle: (label: string) => void;
  onNavClick: () => void;
}) {
  const hasChildren = item.children && item.children.length > 0;

  if (hasChildren) {
    return (
      <div>
        <button
          onClick={() => onToggle(item.label)}
          className="sidebar-link sidebar-link-inactive w-full"
        >
          {item.icon}
          <span className="flex-1 text-left">{item.label}</span>
          {isExpanded ? <ChevronDown className="w-4 h-4 opacity-50" /> : <ChevronRight className="w-4 h-4 opacity-50" />}
        </button>
        {isExpanded && (
          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-secondary-200 dark:border-secondary-700 pl-3">
            {item.children!.map(child => (
              <NavLink
                key={child.path}
                to={child.path}
                onClick={onNavClick}
                end={child.path === '/tickets'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`
                }
              >
                {child.icon}
                <span>{child.label}</span>
              </NavLink>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <NavLink
      to={item.path}
      onClick={onNavClick}
      end
      className={({ isActive }) =>
        `sidebar-link ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`
      }
    >
      {item.icon}
      <span>{item.label}</span>
      {item.badge && (
        <span className="ml-auto bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded-full">
          {item.badge}
        </span>
      )}
    </NavLink>
  );
}
