import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, HelpCircle, Loader2, Mail, CheckCircle } from 'lucide-react';
import { sendForgotPasswordEmail } from '../../services/authService';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await sendForgotPasswordEmail(email);
      setSent(true);
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-900 via-secondary-800 to-primary-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
            <HelpCircle className="w-5 h-5 text-white" />
          </div>
          <span className="text-white font-bold text-lg">ServiceDesk Pro</span>
        </div>

        <div className="bg-white dark:bg-secondary-800 rounded-2xl p-8 shadow-2xl">
          {!sent ? (
            <>
              <div className="mb-8">
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mb-4">
                  <Mail className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h2 className="text-2xl font-bold text-secondary-900 dark:text-secondary-100">Reset password</h2>
                <p className="text-secondary-500 dark:text-secondary-400 mt-1 text-sm">
                  Enter your work email and we'll send you a reset link.
                </p>
              </div>

              {error && (
                <div className="bg-error-50 dark:bg-error-900/20 border border-error-200 dark:border-error-800 text-error-700 dark:text-error-400 text-sm px-4 py-3 rounded-lg mb-4">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Work Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input"
                    placeholder="you@company.com"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-2.5"
                >
                  {isSubmitting
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                    : 'Send Reset Link'
                  }
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 bg-success-100 dark:bg-success-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-success-600 dark:text-success-400" />
              </div>
              <h3 className="text-xl font-bold text-secondary-900 dark:text-secondary-100 mb-2">Check your email</h3>
              <p className="text-secondary-500 dark:text-secondary-400 text-sm mb-6">
                If <strong>{email}</strong> is registered, you'll receive a password reset link within minutes.
              </p>
              <p className="text-xs text-secondary-400 dark:text-secondary-500">
                Didn't receive it? Check your spam folder or contact IT support.
              </p>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-secondary-200 dark:border-secondary-700">
            <Link
              to="/login"
              className="flex items-center gap-2 text-sm text-secondary-600 dark:text-secondary-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
