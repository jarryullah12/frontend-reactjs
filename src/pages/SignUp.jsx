import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function SignUp() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function set(k) {
    return (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے');
    if (form.password !== form.confirm) return setError('پاس ورڈ اور تصدیق ایک جیسی نہیں');
    setBusy(true);
    try {
      await signUp({ name: form.name, email: form.email, password: form.password });
      navigate('/');
    } catch (err) {
      setError(err.message || 'اکاؤنٹ نہیں بن سکا');
    } finally {
      setBusy(false);
    }
  }

  const cls =
    'w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea] focus:ring-2 focus:ring-[#667eea]/30';

  return (
    <div className="brand-gradient flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="font-urdu mb-1 text-center text-3xl font-bold leading-loose text-[#667eea]">رجسٹر کریں</h1>
        <p className="mb-6 text-center text-sm text-gray-500">نیا اکاؤنٹ بنائیں</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm font-bold text-gray-700">نام</label>
            <input id="name" value={form.name} onChange={set('name')} required className={cls} placeholder="اپنا نام لکھیں" />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-bold text-gray-700">ای میل</label>
            <input id="email" type="email" value={form.email} onChange={set('email')} required className={cls} placeholder="اپنا ای میل لکھیں" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-bold text-gray-700">پاس ورڈ</label>
            <PasswordInput id="password" value={form.password} onChange={set('password')} className={cls} placeholder="کم از کم 6 حروف" autoComplete="new-password" />
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-bold text-gray-700">پاس ورڈ کی تصدیق</label>
            <PasswordInput id="confirm" value={form.confirm} onChange={set('confirm')} className={cls} placeholder="دوبارہ پاس ورڈ لکھیں" autoComplete="new-password" />
          </div>

          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="brand-gradient w-full rounded-lg py-2.5 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'انتظار کریں…' : 'اکاؤنٹ بنائیں'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-gray-600">
          پہلے سے اکاؤنٹ ہے؟{' '}
          <Link to="/signin" className="font-bold text-[#667eea] hover:underline">
            لاگ ان کریں
          </Link>
        </p>
      </div>
    </div>
  );
}
