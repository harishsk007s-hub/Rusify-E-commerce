import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldAlert, Eye, EyeOff } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // If already logged in as admin, redirect
  useEffect(() => {
    const adminToken = localStorage.getItem('vinoth_admin_token');
    const adminUser = localStorage.getItem('vinoth_admin');
    if (adminToken && adminUser) {
      navigate('/admin/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const response = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed.');
      }

      // Store admin details
      localStorage.setItem('vinoth_admin_token', data.token);
      localStorage.setItem('vinoth_admin', JSON.stringify(data.user));

      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'System error. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50/50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 text-left">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Aesthetic Logo Emblem */}
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-serif text-xl font-bold shadow-lg shadow-primary/20">
          V
        </div>
        <h2 className="mt-6 text-center font-editorial text-3xl font-bold text-stone-900">
          Admin Portal
        </h2>
        <p className="mt-2 text-center text-xs font-bold text-stone-400 uppercase tracking-widest">
          Secure Executive Login
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-stone-200/60 shadow-xl shadow-stone-200/20 sm:rounded-3xl sm:px-10">
          
          {errorMsg && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-2.5 text-red-650 text-xs font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                Administrator Email
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 h-4 w-4 text-stone-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@vinothstore.com"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-4 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                Security Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 h-4 w-4 text-stone-400" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3 pl-10 pr-10 text-xs outline-none focus:border-primary focus:bg-white transition-colors text-stone-850 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-stone-450 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-full text-xs font-bold uppercase tracking-wider text-white bg-primary hover:bg-primary-hover shadow-md shadow-primary/10 transition-colors focus:outline-none disabled:opacity-50"
              >
                {loading ? 'Authorizing Session...' : 'Authenticate'}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-stone-150/40 pt-4 text-center">
            <span className="text-[10px] text-stone-400 font-medium">
              Vinoth Store Enterprise Management Console. &copy; 2026.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminLogin;
