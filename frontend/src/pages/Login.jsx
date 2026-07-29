import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to sign in. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const setDemoAccount = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 p-8 rounded-3xl shadow-2xl">
      <h2 className="text-xl font-bold text-white mb-2">Welcome Back</h2>
      <p className="text-xs text-slate-400 mb-6">Sign in to access your hospital management dashboard</p>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="doctor@medpulse.org"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-500 hover:to-teal-400 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </>
          )}
        </button>
      </form>

      {/* Demo credentials helper buttons */}
      <div className="mt-6 pt-6 border-t border-slate-800">
        <p className="text-[11px] font-semibold text-slate-400 mb-2.5">Quick Demo Login Presets:</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setDemoAccount('admin@medpulse.org', 'admin123')}
            className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-medium text-slate-300 text-left transition truncate"
          >
            🔑 Admin
          </button>
          <button
            onClick={() => setDemoAccount('doctor@medpulse.org', 'doctor123')}
            className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-medium text-slate-300 text-left transition truncate"
          >
            🩺 Doctor
          </button>
          <button
            onClick={() => setDemoAccount('pharmacist@medpulse.org', 'pharmacy123')}
            className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-medium text-slate-300 text-left transition truncate"
          >
            💊 Pharmacist
          </button>
          <button
            onClick={() => setDemoAccount('patient@medpulse.org', 'patient123')}
            className="px-2.5 py-1.5 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-lg text-[11px] font-medium text-slate-300 text-left transition truncate"
          >
            👤 Patient
          </button>
        </div>
      </div>

      <div className="mt-6 text-center text-xs text-slate-400">
        Don't have an account?{' '}
        <Link to="/register" className="font-semibold text-blue-400 hover:underline">
          Register here
        </Link>
      </div>
    </div>
  );
};
