import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import PasswordInput from '../components/PasswordInput';
import { UserIcon } from '../components/Icons';

export default function SignIn() {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const notice = location.state?.message || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'لاگ ان نہیں ہو سکا');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="brand-gradient flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-[#667eea]/10 text-[#667eea]">
            <UserIcon className="h-9 w-9" />
          </div>
          <h1 className="font-urdu text-3xl font-bold leading-loose text-[#667eea]">وکالت اشاعت</h1>
          <p className="mt-1 text-sm text-gray-500">ایشاعت ڈیٹا ہب میں لاگ ان کریں</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-bold text-gray-700">ای میل</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="اپنا ای میل لکھیں"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/30"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-bold text-gray-700">پاس ورڈ</label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="اپنا پاس ورڈ درج کریں"
              autoComplete="current-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/30"
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          {!error && notice && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>
          )}

          <div className="text-left">
            <Link to="/forgot-password" className="text-sm text-[#667eea] hover:underline">
              پاس ورڈ بھول گئے؟
            </Link>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="brand-gradient w-full rounded-lg py-2.5 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'انتظار کریں…' : 'لاگ ان کریں'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          اکاؤنٹ نہیں ہے؟{' '}
          <Link to="/signup" className="font-bold text-[#667eea] hover:underline">
            رجسٹر کریں
          </Link>
        </p>

        {!isSupabaseConfigured && (
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-800">
            ڈیمو موڈ (Supabase سیٹ نہیں): demo@ishaat.local / demo123
          </p>
        )}
      </div>
    </div>
  );
}
