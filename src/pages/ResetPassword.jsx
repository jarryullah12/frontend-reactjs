import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    if (password.length < 6) return setError('پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے');
    if (password !== confirm) return setError('دونوں پاس ورڈ ایک جیسے ہوں');
    setBusy(true);
    try {
      await updatePassword(password);
      navigate('/signin');
    } catch (err) {
      setError(err.message || 'پاس ورڈ تبدیل نہیں ہو سکا');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="brand-gradient flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <h1 className="font-urdu mb-6 text-center text-3xl font-bold leading-loose text-[#667eea]">نیا پاس ورڈ رکھیں</h1>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-bold text-gray-700">نیا پاس ورڈ</label>
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea]"
            />
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-bold text-gray-700">پاس ورڈ کی تصدیق</label>
            <PasswordInput
              id="confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-[#667eea]"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="brand-gradient w-full rounded-lg py-2.5 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? 'محفوظ ہو رہا ہے…' : 'پاس ورڈ محفوظ کریں'}
          </button>
        </form>
      </div>
    </div>
  );
}
