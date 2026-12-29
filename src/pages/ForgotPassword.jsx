import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ForgotPassword() {
  const { getPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [found, setFound] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setFound('');
    setBusy(true);
    try {
      const pwd = await getPassword(email);
      setFound(pwd);
    } catch (err) {
      setError(err.message || 'پاس ورڈ نہیں مل سکا');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="brand-gradient flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="font-urdu mb-1 text-center text-3xl font-bold leading-loose text-[#667eea]">پاس ورڈ بھول گئے؟</h1>
        <p className="mb-6 text-center text-sm text-gray-500">اپنا ای میل لکھیں — آپ کا پاس ورڈ یہیں دکھا دیا جائے گا</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-bold text-gray-700">ای میل</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="اپنا ای میل لکھیں"
              autoComplete="email"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/30"
            />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          {found && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-center">
              <p className="text-sm text-emerald-700">آپ کا پاس ورڈ:</p>
              <p dir="ltr" className="mt-1 text-lg font-bold tracking-wide text-emerald-900">
                {found}
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="brand-gradient w-full rounded-lg py-2.5 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'دیکھا جا رہا ہے…' : 'پاس ورڈ دکھائیں'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          <Link to="/signin" className="font-bold text-[#667eea] hover:underline">
            لاگ ان پر واپس جائیں
          </Link>
        </p>
      </div>
    </div>
  );
}
