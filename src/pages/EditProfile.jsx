import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import Field, { inputClass } from '../components/Field';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function EditProfile() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password && password.length < 6) return setError('پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے');
    setBusy(true);
    try {
      await updateProfile({
        id: user.id,
        name: name !== user.name ? name : '',
        email: email !== user.email ? email : '',
        password: password || '',
      });
      setPassword('');
      setInfo('پروفائل اپڈیٹ ہو گئی');
      if (email === user.email) navigate('/settings');
    } catch (err) {
      setError(err.message || 'پروفائل اپڈیٹ نہیں ہو سکی');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="پروفائل ایڈٹ" />
      <form onSubmit={onSubmit} className="card mx-auto max-w-xl space-y-4 p-6">
        <Field label="نام">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className={inputClass} />
        </Field>
        <Field label="ای میل" hint="ای میل بدلنے پر تصدیقی لنک آ سکتا ہے">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} />
        </Field>
        <Field label="نیا پاس ورڈ" hint="خالی چھوڑ دیں تو پاس ورڈ نہیں بدلے گا">
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} required={false} className={inputClass} placeholder="کم از کم 6 حروف" autoComplete="new-password" />
        </Field>

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {info && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{info}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={busy} className="brand-gradient flex-1 rounded-lg py-2.5 font-bold text-white hover:opacity-90 disabled:opacity-60">
            {busy ? 'محفوظ ہو رہا ہے…' : 'محفوظ کریں'}
          </button>
          <button type="button" onClick={() => navigate('/settings')} className="rounded-lg bg-gray-500 px-5 py-2.5 font-bold text-white hover:bg-gray-600">
            واپس
          </button>
        </div>
      </form>
    </div>
  );
}
