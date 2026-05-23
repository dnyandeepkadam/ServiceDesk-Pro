/**
 * ticketService.ts
 *
 * Frontend-only ticket service using mock data.
 * BACKEND INTEGRATION: Replace mock logic with fetch/axios calls to your API.
 *
 * Expected backend endpoints:
 *   GET    /api/tickets                     - list with filters & pagination
 *   GET    /api/tickets/:id                 - single ticket
 *   POST   /api/tickets                     - create ticket
 *   PATCH  /api/tickets/:id                 - update ticket
 *   DELETE /api/tickets/:id                 - delete ticket
 *   GET    /api/tickets/:id/comments        - list comments
 *   POST   /api/tickets/:id/comments        - add comment
 *   POST   /api/tickets/:id/attachments     - upload attachment
 *   GET    /api/tickets/my                  - current user's tickets
 */

import {
  Ticket, CreateTicketPayload, UpdateTicketPayload,
  AddCommentPayload, Comment, TicketFilters,
  PaginatedResponse, TicketType
} from '../types';
import ticketsData from '../data/tickets.json';
import { getSLATargetHours, calculateSLAStatus } from '../utils/sla';
import { getToken } from './authService';

const MOCK_DELAY = 400;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// In-memory store (simulates database)
let ticketStore: Ticket[] = ticketsData.tickets as unknown as Ticket[];
let commentIdCounter = 100;

function getNextId(type: TicketType): string {
  const prefix = type === 'IN' ? 'IN-5' : type === 'CR' ? 'CR-1' : 'SR-1';
  const existing = ticketStore.filter(t => t.type === type);
  const max = existing.length > 0
    ? Math.max(...existing.map(t => parseInt(t.ticketNumber.replace(/\D/g, ''), 10)))
    : type === 'IN' ? 500 : type === 'CR' ? 100 : 1000;
  return `${prefix}${String(max + 1).slice(-2)}`;
}

function getAuthHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getTickets(
  filters: TicketFilters = {},
  page = 1,
  pageSize = 10,
  sortField = 'createdAt',
  sortDir: 'asc' | 'desc' = 'desc'
): Promise<PaginatedResponse<Ticket>> {
  await delay(MOCK_DELAY);
  void getAuthHeaders();

  let results = [...ticketStore];

  if (filters.type?.length) {
    results = results.filter(t => filters.type!.includes(t.type));
  }
  if (filters.status?.length) {
    results = results.filter(t => filters.status!.includes(t.status));
  }
  if (filters.priority?.length) {
    results = results.filter(t => filters.priority!.includes(t.priority));
  }
  if (filters.category?.length) {
    results = results.filter(t => filters.category!.includes(t.category));
  }
  if (filters.assignedTo?.length) {
    results = results.filter(t => t.assignedTo && filters.assignedTo!.includes(t.assignedTo));
  }
  if (filters.dateFrom) {
    results = results.filter(t => t.createdAt >= filters.dateFrom!);
  }
  if (filters.dateTo) {
    results = results.filter(t => t.createdAt <= filters.dateTo! + 'T23:59:59Z');
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    results = results.filter(t =>
      t.ticketNumber.toLowerCase().includes(q) ||
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.createdByName.toLowerCase().includes(q)
    );
  }

  results.sort((a, b) => {
    const av = (a as any)[sortField] ?? '';
    const bv = (b as any)[sortField] ?? '';
    return sortDir === 'asc'
      ? av < bv ? -1 : av > bv ? 1 : 0
      : av > bv ? -1 : av < bv ? 1 : 0;
  });

  const total = results.length;
  const start = (page - 1) * pageSize;
  const data = results.slice(start, start + pageSize);

  return { data, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

export async function getTicketById(id: string): Promise<Ticket | null> {
  await delay(MOCK_DELAY);
  return ticketStore.find(t => t.id === id || t.ticketNumber === id) ?? null;
}

export async function getMyTickets(userId: string): Promise<Ticket[]> {
  await delay(MOCK_DELAY);
  return ticketStore.filter(t => t.createdBy === userId);
}

export async function createTicket(payload: CreateTicketPayload, userId: string, userName: string): Promise<Ticket> {
  await delay(MOCK_DELAY);

  const id = `tk-${payload.type.toLowerCase()}-${Date.now()}`;
  const ticketNumber = getNextId(payload.type);
  const now = new Date().toISOString();
  const targetHours = getSLATargetHours(payload.priority);
  const dueAt = new Date(Date.now() + targetHours * 60 * 60 * 1000).toISOString();

  const newTicket: Ticket = {
    id,
    ticketNumber,
    type: payload.type,
    title: payload.title,
    description: payload.description,
    category: payload.category,
    subcategory: payload.subcategory,
    status: 'New',
    priority: payload.priority,
    impact: payload.impact,
    urgency: payload.urgency,
    risk: payload.risk,
    rootCause: payload.rootCause,
    createdAt: now,
    updatedAt: now,
    createdBy: userId,
    createdByName: userName,
    department: payload.department,
    location: payload.location,
    parentTicketId: payload.parentTicketId,
    childTicketIds: [],
    attachments: [],
    comments: [],
    sla: {
      priority: payload.priority,
      targetHours,
      startedAt: now,
      dueAt,
      status: 'On Track',
    },
    tags: [],
  };

  ticketStore = [newTicket, ...ticketStore];

  if (payload.parentTicketId) {
    ticketStore = ticketStore.map(t =>
      t.id === payload.parentTicketId
        ? { ...t, childTicketIds: [...(t.childTicketIds ?? []), id] }
        : t
    );
  }

  return newTicket;
}

export async function updateTicket(id: string, payload: UpdateTicketPayload): Promise<Ticket> {
  await delay(MOCK_DELAY);

  const ticket = ticketStore.find(t => t.id === id);
  if (!ticket) throw new Error('Ticket not found');

  const now = new Date().toISOString();
  const updated: Ticket = {
    ...ticket,
    ...payload,
    updatedAt: now,
    resolvedAt: payload.status === 'Resolved' ? now : ticket.resolvedAt,
    closedAt: payload.status === 'Closed' ? now : ticket.closedAt,
    sla: {
      ...ticket.sla,
      status: payload.status && ['Resolved', 'Closed'].includes(payload.status)
        ? 'Resolved'
        : calculateSLAStatus(ticket.sla),
    },
  };

  ticketStore = ticketStore.map(t => t.id === id ? updated : t);
  return updated;
}

export async function addComment(ticketId: string, payload: AddCommentPayload, authorId: string, authorName: string, authorRole: 'admin' | 'employee'): Promise<Comment> {
  await delay(MOCK_DELAY);

  const ticket = ticketStore.find(t => t.id === ticketId);
  if (!ticket) throw new Error('Ticket not found');

  const comment: Comment = {
    id: `cmt-${++commentIdCounter}`,
    ticketId,
    author: authorName,
    authorId,
    authorRole,
    content: payload.content,
    createdAt: new Date().toISOString(),
    isInternal: payload.isInternal,
  };

  ticketStore = ticketStore.map(t =>
    t.id === ticketId
      ? { ...t, comments: [...t.comments, comment], updatedAt: new Date().toISOString() }
      : t
  );

  return comment;
}

export async function deleteTicket(id: string): Promise<void> {
  await delay(MOCK_DELAY);
  ticketStore = ticketStore.filter(t => t.id !== id);
}

export async function getTicketsByParent(parentId: string): Promise<Ticket[]> {
  await delay(MOCK_DELAY);
  return ticketStore.filter(t => t.parentTicketId === parentId);
}
