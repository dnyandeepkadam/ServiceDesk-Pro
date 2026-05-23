// ─── Enumerations ────────────────────────────────────────────────────────────

export type TicketType = 'SR' | 'CR' | 'IN';

export type TicketStatus =
  | 'New'
  | 'Assigned'
  | 'In Progress'
  | 'Pending'
  | 'Rejected'
  | 'Resolved'
  | 'Closed';

export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';

export type Impact = 'Organization-Wide' | 'Department' | 'Team' | 'Individual';

export type Urgency = 'Immediate' | 'High' | 'Medium' | 'Low';

export type Risk = 'Very High' | 'High' | 'Medium' | 'Low';

export type UserRole = 'admin' | 'employee';

export type SLAStatus = 'On Track' | 'At Risk' | 'Breached' | 'Resolved';

// ─── User ─────────────────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  location: string;
  avatar?: string;
  title: string;
  phone?: string;
  createdAt: string;
  isActive: boolean;
}

export interface Engineer extends User {
  role: 'admin';
  assignedTickets: number;
  resolvedThisMonth: number;
  avgResolutionTime: number; // in hours
}

// ─── Ticket ───────────────────────────────────────────────────────────────────

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface Comment {
  id: string;
  ticketId: string;
  author: string;
  authorId: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
  isInternal: boolean;
}

export interface SLAInfo {
  priority: Priority;
  targetHours: number;
  startedAt: string;
  dueAt: string;
  status: SLAStatus;
  breachedAt?: string;
}

export interface Ticket {
  id: string;
  ticketNumber: string;
  type: TicketType;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  status: TicketStatus;
  priority: Priority;
  impact: Impact;
  urgency: Urgency;
  risk: Risk;
  rootCause?: string;
  resolutionSummary?: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  closedAt?: string;
  createdBy: string;
  createdByName: string;
  department: string;
  location: string;
  assignedTo?: string;
  assignedToName?: string;
  parentTicketId?: string;
  childTicketIds?: string[];
  attachments: Attachment[];
  comments: Comment[];
  sla: SLAInfo;
  tags?: string[];
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface KPIData {
  label: string;
  value: number;
  change: number;
  changeType: 'increase' | 'decrease';
  unit?: string;
}

export interface TicketTrend {
  date: string;
  sr: number;
  cr: number;
  in: number;
  resolved: number;
}

export interface CategoryDistribution {
  category: string;
  count: number;
  percentage: number;
  color: string;
}

export interface EngineerWorkload {
  id: string;
  name: string;
  assigned: number;
  resolved: number;
  breached: number;
  avgResolutionHours: number;
}

export interface RecentActivity {
  id: string;
  type: 'created' | 'updated' | 'resolved' | 'assigned' | 'commented' | 'breached';
  ticketId: string;
  ticketNumber: string;
  description: string;
  actor: string;
  timestamp: string;
}

export interface DashboardData {
  kpis: {
    totalTickets: KPIData;
    openTickets: KPIData;
    resolvedToday: KPIData;
    slaBreached: KPIData;
    avgResolutionTime: KPIData;
    customerSatisfaction: KPIData;
  };
  ticketTrend: TicketTrend[];
  categoryDistribution: CategoryDistribution[];
  statusDistribution: { status: TicketStatus; count: number; color: string }[];
  priorityDistribution: { priority: Priority; count: number; color: string }[];
  engineerWorkload: EngineerWorkload[];
  recentActivity: RecentActivity[];
  slaBreachByPriority: { priority: Priority; breached: number; total: number }[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  location: string;
  title: string;
  avatar?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// ─── Forms ────────────────────────────────────────────────────────────────────

export interface CreateTicketPayload {
  type: TicketType;
  title: string;
  description: string;
  category: string;
  subcategory: string;
  priority: Priority;
  impact: Impact;
  urgency: Urgency;
  risk: Risk;
  rootCause?: string;
  department: string;
  location: string;
  attachments?: File[];
  parentTicketId?: string;
}

export interface UpdateTicketPayload {
  status?: TicketStatus;
  assignedTo?: string;
  priority?: Priority;
  resolutionSummary?: string;
  rootCause?: string;
}

export interface AddCommentPayload {
  content: string;
  isInternal: boolean;
}

// ─── Filters & Pagination ─────────────────────────────────────────────────────

export interface TicketFilters {
  type?: TicketType[];
  status?: TicketStatus[];
  priority?: Priority[];
  category?: string[];
  assignedTo?: string[];
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total: number;
}

export interface SortState {
  field: string;
  direction: 'asc' | 'desc';
}

// ─── API Response Wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ─── Notification ─────────────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

// ─── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  subcategories: string[];
}
