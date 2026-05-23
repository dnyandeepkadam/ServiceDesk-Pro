import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Edit2, Lock, Unlock, Paperclip, Send,
  Clock, MapPin, Building2, Tag, AlertTriangle, CheckCircle,
  MessageCircle, User, Shield, ExternalLink, Loader2, ChevronDown
} from 'lucide-react';
import { getTicketById, updateTicket, addComment } from '../../services/ticketService';
import { getEngineers } from '../../services/userService';
import { StatusBadge, TypeBadge, PriorityBadge, SLABadge } from '../../components/ui/Badge';
import { SLATimer } from '../../components/ui/SLATimer';
import { Skeleton } from '../../components/ui/Skeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { formatDateTime, formatRelativeTime, formatFileSize } from '../../utils/format';
import { STATUS_FLOW, getTicketTypeLabel, ALL_STATUSES } from '../../utils/ticket';
import { calculateSLAStatus, shouldShowRootCause } from '../../utils/sla';
import { useAuthStore } from '../../store/authStore';
import { notify } from '../../store/notificationStore';
import { TicketStatus, UpdateTicketPayload } from '../../types';

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const [comment, setComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [editForm, setEditForm] = useState<UpdateTicketPayload>({});

  const { data: ticket, isLoading, error } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => getTicketById(id!),
    enabled: !!id,
  });

  const { data: engineers } = useQuery({
    queryKey: ['engineers'],
    queryFn: getEngineers,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: UpdateTicketPayload) => updateTicket(id!, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ticket', id] });
      qc.invalidateQueries({ queryKey: ['tickets'] });
      notify('success', 'Ticket updated successfully');
      setEditModal(false);
      setAssignModal(false);
    },
    onError: () => notify('error', 'Failed to update ticket'),
  });

  const commentMutation = useMutation({
    mutationFn: () => addComment(id!, { content: comment, isInternal }, user!.id, user!.name, user!.role),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ticket', id] });
      setComment('');
      notify('success', 'Comment added');
    },
    onError: () => notify('error', 'Failed to add comment'),
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !ticket) {
    return <EmptyState title="Ticket not found" description="The ticket you're looking for doesn't exist or has been removed." action={<Link to="/tickets" className="btn-secondary btn-sm">Back to tickets</Link>} />;
  }

  const isAdmin = user?.role === 'admin';
  const nextStatuses = STATUS_FLOW[ticket.status] ?? [];
  const slaStatus = calculateSLAStatus(ticket.sla);
  const showRootCause = shouldShowRootCause(ticket.priority, ticket.risk);

  const handleStatusChange = (status: TicketStatus) => {
    updateMutation.mutate({ status });
  };

  const handleAssign = (engineerId: string, engineerName: string) => {
    updateMutation.mutate({ assignedTo: engineerId } as any);
    updateMutation.mutate({ status: ticket.status === 'New' ? 'Assigned' : ticket.status });
    notify('success', `Ticket assigned to ${engineerName}`);
    setAssignModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Breadcrumb / Back */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="btn-ghost btn-sm p-1.5 rounded-lg">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <nav className="flex items-center gap-1 text-sm text-secondary-500 dark:text-secondary-400">
            <Link to="/tickets" className="hover:text-primary-600 dark:hover:text-primary-400">Tickets</Link>
            <span>/</span>
            <span className="font-mono font-medium text-secondary-700 dark:text-secondary-300">{ticket.ticketNumber}</span>
          </nav>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {isAdmin && nextStatuses.length > 0 && (
            <div className="relative group">
              <button className="btn-secondary btn-sm gap-2">
                Update Status <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <div className="absolute right-0 top-full mt-1 w-44 card shadow-lg py-1 z-10 hidden group-hover:block">
                {nextStatuses.map(s => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(s)}
                    disabled={updateMutation.isPending}
                    className="flex items-center w-full px-3 py-2 text-sm text-secondary-700 dark:text-secondary-300 hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {isAdmin && (
            <button onClick={() => setAssignModal(true)} className="btn-secondary btn-sm">
              <User className="w-4 h-4" /> Assign
            </button>
          )}
          {isAdmin && (
            <button onClick={() => { setEditForm({ resolutionSummary: ticket.resolutionSummary, rootCause: ticket.rootCause }); setEditModal(true); }} className="btn-primary btn-sm">
              <Edit2 className="w-4 h-4" /> Edit
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Ticket Header Card */}
          <div className="card p-6">
            <div className="flex items-start gap-3 mb-4 flex-wrap">
              <TypeBadge type={ticket.type} />
              <span className="font-mono text-sm font-semibold text-secondary-600 dark:text-secondary-400">{ticket.ticketNumber}</span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              {ticket.sla.status === 'Breached' && (
                <span className="badge bg-error-100 text-error-700 dark:bg-error-900/30 dark:text-error-400 font-medium">
                  <AlertTriangle className="w-3 h-3" /> SLA Breached
                </span>
              )}
            </div>

            <h1 className="text-xl font-bold text-secondary-900 dark:text-secondary-100 mb-3">{ticket.title}</h1>

            <div className="prose-sm text-secondary-700 dark:text-secondary-300 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </div>

            {ticket.tags && ticket.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-4">
                {ticket.tags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400">
                    <Tag className="w-3 h-3" /> {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Root Cause / Resolution */}
          {(showRootCause || ticket.resolutionSummary) && (
            <div className="card p-6 space-y-4">
              {showRootCause && ticket.rootCause && (
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-2">
                    <AlertTriangle className="w-4 h-4 text-warning-500" /> Root Cause Analysis
                  </h3>
                  <div className="bg-warning-50 dark:bg-warning-900/10 border border-warning-200 dark:border-warning-800/30 rounded-lg p-4 text-sm text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">
                    {ticket.rootCause}
                  </div>
                </div>
              )}
              {ticket.resolutionSummary && (
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-2">
                    <CheckCircle className="w-4 h-4 text-success-500" /> Resolution Summary
                  </h3>
                  <div className="bg-success-50 dark:bg-success-900/10 border border-success-200 dark:border-success-800/30 rounded-lg p-4 text-sm text-secondary-700 dark:text-secondary-300 whitespace-pre-wrap">
                    {ticket.resolutionSummary}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Attachments */}
          {ticket.attachments.length > 0 && (
            <div className="card p-6">
              <h3 className="flex items-center gap-2 section-title mb-4">
                <Paperclip className="w-4 h-4" /> Attachments ({ticket.attachments.length})
              </h3>
              <div className="space-y-2">
                {ticket.attachments.map(att => (
                  <div key={att.id} className="flex items-center gap-3 p-3 bg-secondary-50 dark:bg-secondary-900/50 rounded-lg border border-secondary-200 dark:border-secondary-700 hover:border-primary-300 transition-colors cursor-pointer group">
                    <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Paperclip className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-secondary-800 dark:text-secondary-200 truncate">{att.name}</div>
                      <div className="text-xs text-secondary-500">{formatFileSize(att.size)} · Uploaded by {att.uploadedBy}</div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-secondary-400 group-hover:text-primary-600 transition-colors" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Child Tickets */}
          {ticket.childTicketIds && ticket.childTicketIds.length > 0 && (
            <div className="card p-6">
              <h3 className="section-title mb-4">Related Change Requests</h3>
              <div className="space-y-2">
                {ticket.childTicketIds.map(childId => (
                  <Link key={childId} to={`/tickets/${childId}`} className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:underline">
                    <ExternalLink className="w-3.5 h-3.5" /> {childId}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="card p-6">
            <h3 className="flex items-center gap-2 section-title mb-5">
              <MessageCircle className="w-4 h-4" /> Comments ({ticket.comments.length})
            </h3>

            {ticket.comments.length === 0 ? (
              <p className="text-sm text-secondary-500 dark:text-secondary-400 text-center py-6">No comments yet. Be the first to add one.</p>
            ) : (
              <div className="space-y-4 mb-6">
                {ticket.comments.map(c => (
                  <div key={c.id} className={`flex gap-3 ${c.isInternal ? 'opacity-75' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${c.authorRole === 'admin' ? 'bg-primary-100 dark:bg-primary-900/30' : 'bg-secondary-100 dark:bg-secondary-700'}`}>
                      <span className="text-xs font-semibold text-primary-700 dark:text-primary-400">
                        {c.author.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{c.author}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded uppercase font-mono ${c.authorRole === 'admin' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-600 dark:text-secondary-400'}`}>
                          {c.authorRole}
                        </span>
                        {c.isInternal && (
                          <span className="text-xs px-1.5 py-0.5 rounded bg-warning-100 dark:bg-warning-900/30 text-warning-700 dark:text-warning-400 uppercase font-mono flex items-center gap-1">
                            <Lock className="w-2.5 h-2.5" /> Internal
                          </span>
                        )}
                        <span className="text-xs text-secondary-400">{formatRelativeTime(c.createdAt)}</span>
                      </div>
                      <div className={`text-sm text-secondary-700 dark:text-secondary-300 rounded-lg p-3 ${c.isInternal ? 'bg-warning-50 dark:bg-warning-900/10 border border-warning-200 dark:border-warning-800/30' : 'bg-secondary-50 dark:bg-secondary-900/50'}`}>
                        {c.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add comment */}
            <div className="border-t border-secondary-200 dark:border-secondary-700 pt-4">
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                className="input resize-none text-sm"
              />
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <label className="flex items-center gap-1.5 text-xs text-secondary-600 dark:text-secondary-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isInternal}
                        onChange={e => setIsInternal(e.target.checked)}
                        className="rounded"
                      />
                      {isInternal ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      Internal note
                    </label>
                  )}
                </div>
                <button
                  onClick={() => commentMutation.mutate()}
                  disabled={!comment.trim() || commentMutation.isPending}
                  className="btn-primary btn-sm"
                >
                  {commentMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {commentMutation.isPending ? 'Adding...' : 'Add Comment'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right column - details */}
        <div className="space-y-4">
          {/* SLA */}
          <div className="card p-5">
            <h3 className="section-title mb-4">SLA Status</h3>
            <SLATimer sla={ticket.sla} />
          </div>

          {/* Ticket Info */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Details</h3>
            <dl className="space-y-3">
              <DetailRow icon={<Shield className="w-4 h-4" />} label="Type" value={getTicketTypeLabel(ticket.type)} />
              <DetailRow icon={<User className="w-4 h-4" />} label="Requester" value={ticket.createdByName} />
              <DetailRow icon={<Building2 className="w-4 h-4" />} label="Department" value={ticket.department} />
              <DetailRow icon={<MapPin className="w-4 h-4" />} label="Location" value={ticket.location} />
              <DetailRow icon={<Tag className="w-4 h-4" />} label="Category" value={`${ticket.category} / ${ticket.subcategory}`} />
              <DetailRow icon={<AlertTriangle className="w-4 h-4" />} label="Impact" value={ticket.impact} />
              <DetailRow icon={<Clock className="w-4 h-4" />} label="Urgency" value={ticket.urgency} />
              <DetailRow icon={<Shield className="w-4 h-4" />} label="Risk" value={ticket.risk} />
              {ticket.assignedToName && (
                <DetailRow icon={<User className="w-4 h-4" />} label="Assigned To" value={ticket.assignedToName} />
              )}
              {ticket.parentTicketId && (
                <div>
                  <dt className="text-xs text-secondary-500 mb-0.5">Parent Ticket</dt>
                  <Link to={`/tickets/${ticket.parentTicketId}`} className="text-sm text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1">
                    <ExternalLink className="w-3.5 h-3.5" /> {ticket.parentTicketId}
                  </Link>
                </div>
              )}
            </dl>
          </div>

          {/* Dates */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Timeline</h3>
            <div className="space-y-3">
              <DateRow label="Created" date={ticket.createdAt} />
              <DateRow label="Last Updated" date={ticket.updatedAt} />
              {ticket.resolvedAt && <DateRow label="Resolved" date={ticket.resolvedAt} />}
              {ticket.closedAt && <DateRow label="Closed" date={ticket.closedAt} />}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Ticket"
        size="lg"
        footer={
          <>
            <button onClick={() => setEditModal(false)} className="btn-secondary btn-sm">Cancel</button>
            <button
              onClick={() => updateMutation.mutate(editForm)}
              disabled={updateMutation.isPending}
              className="btn-primary btn-sm"
            >
              {updateMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Changes'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {showRootCause && (
            <div>
              <label className="label">Root Cause Analysis</label>
              <textarea
                rows={4}
                value={editForm.rootCause ?? ''}
                onChange={e => setEditForm(prev => ({ ...prev, rootCause: e.target.value }))}
                className="input resize-none text-sm"
                placeholder="Describe the root cause..."
              />
            </div>
          )}
          <div>
            <label className="label">Resolution Summary</label>
            <textarea
              rows={4}
              value={editForm.resolutionSummary ?? ''}
              onChange={e => setEditForm(prev => ({ ...prev, resolutionSummary: e.target.value }))}
              className="input resize-none text-sm"
              placeholder="Describe how the issue was resolved..."
            />
          </div>
        </div>
      </Modal>

      {/* Assign Modal */}
      <Modal
        isOpen={assignModal}
        onClose={() => setAssignModal(false)}
        title="Assign Ticket"
        size="sm"
      >
        <div className="space-y-2">
          {engineers?.map(eng => (
            <button
              key={eng.id}
              onClick={() => handleAssign(eng.id, eng.name)}
              className="flex items-center gap-3 w-full p-3 rounded-lg hover:bg-secondary-50 dark:hover:bg-secondary-700 transition-colors text-left"
            >
              <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-xs font-bold text-primary-700 dark:text-primary-400">
                  {eng.name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <div>
                <div className="text-sm font-medium text-secondary-800 dark:text-secondary-200">{eng.name}</div>
                <div className="text-xs text-secondary-500">{eng.title}</div>
              </div>
              {ticket.assignedTo === eng.id && (
                <CheckCircle className="w-4 h-4 text-success-500 ml-auto" />
              )}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <div className="text-secondary-400 mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <dt className="text-xs text-secondary-500 dark:text-secondary-400">{label}</dt>
        <dd className="text-sm font-medium text-secondary-800 dark:text-secondary-200 mt-0.5">{value}</dd>
      </div>
    </div>
  );
}

function DateRow({ label, date }: { label: string; date: string }) {
  return (
    <div>
      <dt className="text-xs text-secondary-500 dark:text-secondary-400">{label}</dt>
      <dd className="text-sm text-secondary-700 dark:text-secondary-300 mt-0.5">{formatDateTime(date)}</dd>
    </div>
  );
}
