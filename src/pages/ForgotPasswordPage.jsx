import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please provide an email address.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Invalid email address structure.');
      return;
    }

    // Simulate recovery link delivery
    setSubmitted(true);
    toast.success('Recovery instruction link dispatched!');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {submitted ? (
        <div className="text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
            <FiCheckCircle size={24} />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-bold font-display">Instruction Dispatched</h3>
            <p className="text-xs text-slate-500 dark:text-dark-textSecondary leading-relaxed">
              We have forwarded a password recovery reset token to <strong className="text-slate-800 dark:text-dark-textPrimary">{email}</strong>. Please check your inbox filters.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-block w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover dark:hover:bg-dark-border text-slate-800 dark:text-dark-textPrimary rounded-xl text-sm font-bold transition-all"
          >
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <p className="text-xs text-slate-400 dark:text-dark-textSecondary leading-relaxed text-center">
            Enter your account email below. We'll issue a verification URL token to reset your credentials.
          </p>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs font-semibold flex items-center gap-2">
              <FiAlertCircle size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-dark-textSecondary font-display">
              Account Email
            </label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-textSecondary" />
              <input
                type="email"
                placeholder="example@declutter.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 dark:bg-dark-surfaceHover border border-slate-200 dark:border-dark-border rounded-xl py-3 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                id="forgot-email-input"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-emerald-500/10"
            id="forgot-submit-button"
          >
            Dispatch Recovery Link
          </button>

          <div className="text-center">
            <Link
              to="/login"
              className="text-xs font-bold text-slate-400 dark:text-dark-textSecondary hover:text-slate-600 dark:hover:text-dark-textPrimary transition-colors"
            >
              Return to Login
            </Link>
          </div>
        </form>
      )}
    </motion.div>
  );
}
