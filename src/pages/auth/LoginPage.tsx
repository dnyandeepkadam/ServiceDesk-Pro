import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, HelpCircle, Loader2, ShieldCheck, Zap, Users } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { login } from '../../services/authService';
import { notify } from '../../store/notificationStore';

export function LoginPage() {
  const navigate = useNavigate();
  const { setUser, setLoading } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    setLoading(true);
    try {
      const user = await login({ email, password });
      setUser(user);
      notify('success', `Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/dashboard' : '/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'employee') => {
    if (role === 'admin') {
      setEmail('sarah.mitchell@company.com');
      setPassword('admin123');
    } else {
      setEmail('alice.johnson@company.com');
      setPassword('employee123');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-secondary-800 to-primary-900 flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 flex-col justify-between p-12 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <HelpCircle className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="text-xl font-bold text-white">ServiceDesk Pro</div>
            <div className="text-xs text-secondary-400">Enterprise IT Service Management</div>
          </div>
        </div>

        {/* Hero content */}
        <div className="relative">
          <h1 className="text-4xl xl:text-5xl font-bold text-white leading-tight mb-6">
            Resolve IT issues<br />
            <span className="text-primary-400">faster than ever.</span>
          </h1>
          <p className="text-secondary-300 text-lg mb-12 max-w-lg leading-relaxed">
            A modern enterprise ITSM platform for managing service requests, incidents,
            and change requests with real-time SLA tracking.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-3">
            {[
              { icon: <ShieldCheck className="w-4 h-4" />, text: 'SLA Management' },
              { icon: <Zap className="w-4 h-4" />, text: 'Real-time Tracking' },
              { icon: <Users className="w-4 h-4" />, text: 'Team Collaboration' },
            ].map(f => (
              <div key={f.text} className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 text-white/80 text-sm px-4 py-2 rounded-full">
                {f.icon} {f.text}
              </div>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="relative grid grid-cols-3 gap-6">
          {[
            { value: '2,400+', label: 'Active Users' },
            { value: '99.8%', label: 'Uptime SLA' },
            { value: '<4hrs', label: 'Avg Resolution' },
          ].map(s => (
            <div key={s.label} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-sm text-secondary-400 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="w-full lg:w-1/2 xl:w-2/5 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">ServiceDesk Pro</span>
          </div>

          <div className="bg-white dark:bg-secondary-800 rounded-2xl p-8 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Welcome back</h2>
              <p className="text-secondary-500 dark:text-secondary-400 mt-1 text-sm">Sign in to your IT service desk account</p>
            </div>

            {/* Demo account buttons */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              <button
                onClick={() => fillDemo('admin')}
                type="button"
                className="btn-secondary btn-sm text-xs"
              >
                Demo Admin
              </button>
              <button
                onClick={() => fillDemo('employee')}
                type="button"
                className="btn-secondary btn-sm text-xs"
              >
                Demo Employee
              </button>
            </div>

            <div className="flex items-center gap-3 mb-6">
              <div className="flex-1 h-px bg-secondary-200 dark:bg-secondary-700" />
              <span className="text-xs text-secondary-400">or enter credentials</span>
              <div className="flex-1 h-px bg-secondary-200 dark:bg-secondary-700" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 text-error-700 dark:text-error-400 text-sm px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div>
                <label className="label">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input"
                  placeholder="you@company.com"
                  required
                  autoComplete="email"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="label mb-0">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-xs text-primary-600 hover:text-primary-700 dark:text-primary-400 dark:hover:text-primary-300"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input pr-10"
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 hover:text-secondary-600 dark:hover:text-secondary-200"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full py-2.5"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="mt-6 p-3 bg-secondary-50 dark:bg-secondary-900 rounded-lg border border-secondary-200 dark:border-secondary-700">
              <p className="text-xs text-secondary-500 dark:text-secondary-400 font-medium mb-1">Demo Credentials</p>
              <div className="text-xs text-secondary-600 dark:text-secondary-300 space-y-0.5">
                <div><span className="font-medium">Admin:</span> sarah.mitchell@company.com / admin123</div>
                <div><span className="font-medium">Employee:</span> alice.johnson@company.com / employee123</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
