import { Link } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { UserIcon } from '../components/Icons';

export default function Settings() {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader title="پروفائل سیٹنگ" />
      <div className="card mx-auto max-w-xl p-6">
        <div className="mb-6 flex items-center gap-4">
          <div className="brand-gradient flex h-16 w-16 items-center justify-center rounded-full text-white">
            {user?.name ? (
              <span className="text-2xl font-bold">{user.name.trim().charAt(0)}</span>
            ) : (
              <UserIcon className="h-8 w-8" />
            )}
          </div>
          <div>
            <p className="text-lg font-bold text-gray-800">{user?.name || '—'}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <dl className="mb-6 divide-y rounded-lg border border-gray-200">
          <div className="flex justify-between px-4 py-3">
            <dt className="text-gray-500">نام</dt>
            <dd className="font-bold text-gray-800">{user?.name || '—'}</dd>
          </div>
          <div className="flex justify-between px-4 py-3">
            <dt className="text-gray-500">ای میل</dt>
            <dd className="font-bold text-gray-800">{user?.email || '—'}</dd>
          </div>
        </dl>

        <Link
          to="/settings/edit"
          className="brand-gradient block rounded-lg py-2.5 text-center font-bold text-white hover:opacity-90"
        >
          پروفائل ایڈٹ کریں
        </Link>
      </div>
    </div>
  );
}
