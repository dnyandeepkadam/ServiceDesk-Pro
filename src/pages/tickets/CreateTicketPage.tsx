import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Upload, X, Loader2, FileText, AlertTriangle, RefreshCw } from 'lucide-react';
import { createTicket } from '../../services/ticketService';
import { getDepartments, getLocations } from '../../services/userService';
import categoriesData from '../../data/categories.json';
import { CreateTicketPayload, TicketType, Priority, Impact, Urgency, Risk } from '../../types';
import { ALL_PRIORITIES, ALL_IMPACTS, ALL_URGENCIES, ALL_RISKS } from '../../utils/ticket';
import { shouldShowRootCause } from '../../utils/sla';
import { useAuthStore } from '../../store/authStore';
import { notify } from '../../store/notificationStore';

const TICKET_TYPES: { value: TicketType; label: string; desc: string; color: string }[] = [
  { value: 'SR', label: 'Service Request', desc: 'Request for IT services, equipment, or software', color: 'border-primary-300 bg-primary-50 dark:bg-primary-900/10' },
  { value: 'IN', label: 'Incident', desc: 'Report an outage, failure, or security issue', color: 'border-error-300 bg-error-50 dark:bg-error-900/10' },
  { value: 'CR', label: 'Change Request', desc: 'Request a planned change to infrastructure or systems', color: 'border-warning-300 bg-warning-50 dark:bg-warning-900/10' },
];

const SLA_INFO: Record<Priority, string> = {
  Critical: '2 hours response',
  High: '4 hours response',
  Medium: '8 hours response',
  Low: '48 hours response',
};

export function CreateTicketPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const qc = useQueryClient();

  const departments = getDepartments();
  const locations = getLocations();
  const parentTicketId = searchParams.get('parent') || undefined;

  const [form, setForm] = useState<CreateTicketPayload>({
    type: 'SR',
    title: '',
    description: '',
    category: '',
    subcategory: '',
    priority: 'Medium',
    impact: 'Individual',
    urgency: 'Medium',
    risk: 'Low',
    rootCause: '',
    department: user?.department ?? '',
    location: user?.location ?? '',
    parentTicketId,
  });
  const [step, setStep] = useState(1);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedCategory = categoriesData.categories.find(c => c.name === form.category);

  const mutation = useMutation({
    mutationFn: () => createTicket(form, user!.id, user!.name),
    onSuccess: (ticket) => {
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: ['my-tickets'] });
      notify('success', 'Ticket created', `${ticket.ticketNumber} has been submitted successfully.`);
      navigate(`/tickets/${ticket.id}`);
    },
    onError: () => notify('error', 'Failed to create ticket', 'Please try again.'),
  });

  const showRootCause = shouldShowRootCause(form.priority, form.risk);

  const set = <K extends keyof CreateTicketPayload>(key: K, value: CreateTicketPayload[K]) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: '' }));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.category) errs.category = 'Category is required';
    if (!form.subcategory) errs.subcategory = 'Subcategory is required';
    if (!form.department) errs.department = 'Department is required';
    if (!form.location) errs.location = 'Location is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeFile = (idx: number) => setAttachments(prev => prev.filter((_, i) => i !== idx));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="btn-ghost btn-sm p-1.5 rounded-lg">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="page-title">Create New Ticket</h1>
          {parentTicketId && (
            <p className="text-xs text-secondary-500 dark:text-secondary-400 mt-0.5">
              Creating change request under <span className="font-mono font-medium">{parentTicketId}</span>
            </p>
          )}
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map(s => (
          <React.Fragment key={s}>
            <button
              onClick={() => step > s && setStep(s)}
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${s <= step ? 'text-primary-600 dark:text-primary-400' : 'text-secondary-400'}`}
            >
              <span className={`w-6 h-6 rounded-full text-xs flex items-center justify-center font-bold ${s < step ? 'bg-primary-600 text-white' : s === step ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 ring-2 ring-primary-600' : 'bg-secondary-100 dark:bg-secondary-700 text-secondary-500'}`}>
                {s}
              </span>
              <span className="hidden sm:block">{s === 1 ? 'Type & Details' : s === 2 ? 'Classification' : 'Review & Submit'}</span>
            </button>
            {s < 3 && <div className={`flex-1 h-px transition-colors ${s < step ? 'bg-primary-300 dark:bg-primary-700' : 'bg-secondary-200 dark:bg-secondary-700'}`} />}
          </React.Fragment>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Step 1: Type & Basic Details */}
        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            {/* Ticket Type */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">Select Ticket Type</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {TICKET_TYPES.map(t => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => set('type', t.value)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${form.type === t.value ? `${t.color} border-current` : 'border-secondary-200 dark:border-secondary-700 hover:border-secondary-300 dark:hover:border-secondary-600'}`}
                  >
                    <div className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-1">{t.label}</div>
                    <div className="text-xs text-secondary-500 dark:text-secondary-400 leading-snug">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Basic Info */}
            <div className="card p-5 space-y-4">
              <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Ticket Details</h2>

              <div>
                <label className="label">Title / Summary <span className="text-error-500">*</span></label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                  className={`input ${errors.title ? 'input-error' : ''}`}
                  placeholder="Brief description of the issue or request"
                  maxLength={200}
                />
                {errors.title && <p className="text-xs text-error-500 mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="label">Description <span className="text-error-500">*</span></label>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  className={`input resize-none ${errors.description ? 'input-error' : ''}`}
                  placeholder="Provide detailed information about the issue, steps to reproduce, expected vs actual behavior, business impact..."
                />
                {errors.description && <p className="text-xs text-error-500 mt-1">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Department <span className="text-error-500">*</span></label>
                  <select value={form.department} onChange={e => set('department', e.target.value)} className={`input ${errors.department ? 'input-error' : ''}`}>
                    <option value="">Select department</option>
                    {departments.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                  {errors.department && <p className="text-xs text-error-500 mt-1">{errors.department}</p>}
                </div>
                <div>
                  <label className="label">Location <span className="text-error-500">*</span></label>
                  <select value={form.location} onChange={e => set('location', e.target.value)} className={`input ${errors.location ? 'input-error' : ''}`}>
                    <option value="">Select location</option>
                    {locations.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  {errors.location && <p className="text-xs text-error-500 mt-1">{errors.location}</p>}
                </div>
              </div>
            </div>

            {/* Attachments */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">Attachments (Optional)</h2>
              <label className="flex flex-col items-center gap-3 p-6 border-2 border-dashed border-secondary-300 dark:border-secondary-600 rounded-lg cursor-pointer hover:border-primary-400 transition-colors">
                <Upload className="w-8 h-8 text-secondary-400" />
                <div className="text-center">
                  <div className="text-sm font-medium text-secondary-700 dark:text-secondary-300">Drop files here or click to upload</div>
                  <div className="text-xs text-secondary-500">Screenshots, logs, documents (max 10MB each)</div>
                </div>
                <input type="file" multiple onChange={handleFileChange} className="hidden" />
              </label>
              {attachments.length > 0 && (
                <div className="mt-3 space-y-2">
                  {attachments.map((f, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 bg-secondary-50 dark:bg-secondary-900/50 rounded-lg border border-secondary-200 dark:border-secondary-700">
                      <FileText className="w-4 h-4 text-secondary-400 flex-shrink-0" />
                      <span className="text-sm text-secondary-700 dark:text-secondary-300 flex-1 truncate">{f.name}</span>
                      <span className="text-xs text-secondary-400">{(f.size / 1024).toFixed(0)} KB</span>
                      <button type="button" onClick={() => removeFile(i)} className="text-secondary-400 hover:text-error-500">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={() => { if (form.title && form.description && form.department && form.location) { setStep(2); } else { validate(); } }} className="btn-primary">
                Next: Classification
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Classification */}
        {step === 2 && (
          <div className="space-y-4 animate-fade-in">
            <div className="card p-5 space-y-4">
              <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200">Category & Classification</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Category <span className="text-error-500">*</span></label>
                  <select
                    value={form.category}
                    onChange={e => { set('category', e.target.value); set('subcategory', ''); }}
                    className={`input ${errors.category ? 'input-error' : ''}`}
                  >
                    <option value="">Select category</option>
                    {categoriesData.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                  </select>
                  {errors.category && <p className="text-xs text-error-500 mt-1">{errors.category}</p>}
                </div>
                <div>
                  <label className="label">Subcategory <span className="text-error-500">*</span></label>
                  <select
                    value={form.subcategory}
                    onChange={e => set('subcategory', e.target.value)}
                    disabled={!form.category}
                    className={`input ${errors.subcategory ? 'input-error' : ''} disabled:opacity-50`}
                  >
                    <option value="">Select subcategory</option>
                    {selectedCategory?.subcategories.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {errors.subcategory && <p className="text-xs text-error-500 mt-1">{errors.subcategory}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="label">Priority</label>
                  <select value={form.priority} onChange={e => set('priority', e.target.value as Priority)} className="input">
                    {ALL_PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <p className="text-xs text-secondary-500 mt-1">{SLA_INFO[form.priority]}</p>
                </div>
                <div>
                  <label className="label">Impact</label>
                  <select value={form.impact} onChange={e => set('impact', e.target.value as Impact)} className="input">
                    {ALL_IMPACTS.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Urgency</label>
                  <select value={form.urgency} onChange={e => set('urgency', e.target.value as Urgency)} className="input">
                    {ALL_URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Risk</label>
                  <select value={form.risk} onChange={e => set('risk', e.target.value as Risk)} className="input">
                    {ALL_RISKS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              {showRootCause && (
                <div className="p-4 bg-warning-50 dark:bg-warning-900/10 border border-warning-200 dark:border-warning-800/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-warning-600 dark:text-warning-400" />
                    <span className="text-sm font-medium text-warning-800 dark:text-warning-200">Root Cause Required</span>
                    <span className="text-xs text-warning-600 dark:text-warning-400">(High Priority + High Risk)</span>
                  </div>
                  <textarea
                    rows={3}
                    value={form.rootCause ?? ''}
                    onChange={e => set('rootCause', e.target.value)}
                    className="input resize-none text-sm"
                    placeholder="Describe the root cause of this issue..."
                  />
                </div>
              )}
            </div>

            {/* Priority Info */}
            <div className="card p-4 bg-primary-50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800/30">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                  <RefreshCw className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <div className="text-sm font-medium text-primary-800 dark:text-primary-200 mb-1">SLA Target</div>
                  <div className="text-xs text-primary-700 dark:text-primary-300">
                    Based on <strong>{form.priority}</strong> priority: your ticket will be addressed within <strong>{SLA_INFO[form.priority]}</strong>.
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(1)} className="btn-secondary btn-sm">Back</button>
              <button type="button" onClick={() => { if (form.category && form.subcategory) { setStep(3); } else { validate(); } }} className="btn-primary btn-sm">
                Next: Review
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === 3 && (
          <div className="space-y-4 animate-fade-in">
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-secondary-800 dark:text-secondary-200 mb-4">Review your ticket</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                <ReviewRow label="Type" value={`${form.type} — ${form.type === 'SR' ? 'Service Request' : form.type === 'IN' ? 'Incident' : 'Change Request'}`} />
                <ReviewRow label="Title" value={form.title} />
                <ReviewRow label="Category" value={`${form.category} / ${form.subcategory}`} />
                <ReviewRow label="Priority" value={form.priority} />
                <ReviewRow label="Impact" value={form.impact} />
                <ReviewRow label="Urgency" value={form.urgency} />
                <ReviewRow label="Risk" value={form.risk} />
                <ReviewRow label="Department" value={form.department} />
                <ReviewRow label="Location" value={form.location} />
                <ReviewRow label="Requester" value={user?.name ?? ''} />
                <ReviewRow label="SLA Target" value={SLA_INFO[form.priority]} />
                {attachments.length > 0 && <ReviewRow label="Attachments" value={`${attachments.length} file(s)`} />}
              </dl>

              <div className="mt-4">
                <dt className="text-xs text-secondary-500 dark:text-secondary-400 mb-1">Description</dt>
                <dd className="text-sm text-secondary-700 dark:text-secondary-300 bg-secondary-50 dark:bg-secondary-900/50 rounded-lg p-3 whitespace-pre-wrap line-clamp-4">
                  {form.description}
                </dd>
              </div>
            </div>

            <div className="flex justify-between">
              <button type="button" onClick={() => setStep(2)} className="btn-secondary btn-sm">Back</button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="btn-primary"
              >
                {mutation.isPending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                ) : (
                  'Submit Ticket'
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-secondary-500 dark:text-secondary-400">{label}</dt>
      <dd className="text-sm font-medium text-secondary-800 dark:text-secondary-200 mt-0.5">{value || '—'}</dd>
    </div>
  );
}
