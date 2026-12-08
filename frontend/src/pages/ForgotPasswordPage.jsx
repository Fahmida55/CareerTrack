import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Mail, KeyRound, Lock } from 'lucide-react';
import API from '../api/axios';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [serverCode, setServerCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/forgot-password', { email });
      setServerCode(data.resetCode);
      setMessage('রিসেট কোড তৈরি হয়েছে! নিচের কোডটি ব্যবহার করে নতুন পাসওয়ার্ড দিন।');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting code');
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/reset-password', {
        email,
        resetCode,
        newPassword,
      });
      setMessage(data.message);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-[#F8FAFC] dark:bg-[#0B1324]">
      <div className="w-full max-w-md bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-2xl p-7 shadow-sm">
        <Link to="/" className="flex items-center gap-2 justify-center mb-6">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white">
            <Send className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold">
            Career<span className="text-teal-600 dark:text-teal-400">Tracker</span>
          </span>
        </Link>

        <h2 className="text-2xl font-bold text-center mb-2">Reset Password</h2>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 rounded-xl bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-sm">
            {message}
            {serverCode && step === 2 && (
              <div className="mt-1 font-bold">Your Reset Code: {serverCode}</div>
            )}
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Registered Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold">
              Get Reset Code
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Reset Code</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  placeholder="Enter 6-digit code"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold">
              Update Password
            </button>
          </form>
        )}

        {step === 3 && (
          <Link
            to="/login"
            className="block text-center w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold"
          >
            Go to Login
          </Link>
        )}

        <p className="mt-5 text-center text-sm">
          <Link to="/login" className="text-slate-500 hover:text-teal-600">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}