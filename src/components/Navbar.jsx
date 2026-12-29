import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  InboxIcon,
  ListIcon,
  SendIcon,
  TableIcon,
  FolderPlusIcon,
  FolderIcon,
  CogIcon,
  LogoutIcon,
  MenuIcon,
  UserIcon,
} from './Icons';

const links = [
  { to: '/', label: 'ڈیش بورڈ', Icon: CogIcon, end: true },
  { to: '/amad/add', label: 'ڈاک آمد اندراج', Icon: InboxIcon },
  { to: '/amad/list', label: 'ڈاک آمد فہرست', Icon: ListIcon },
  { to: '/rawangi/add', label: 'روانگی ڈاک اندراج', Icon: SendIcon },
  { to: '/rawangi/list', label: 'روانگی ڈاک فہرست', Icon: TableIcon },
  { to: '/file/add', label: 'دفتر فائل اندراج', Icon: FolderPlusIcon },
  { to: '/file/list', label: 'دفتر فائل فہرست', Icon: FolderIcon },
  { to: '/settings', label: 'پروفائل سیٹنگ', Icon: UserIcon },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/signin');
  }

  return (
    <header className="brand-gradient sticky top-0 z-40 text-white shadow-lg">
      {/* Upar wali patti: darmiyan mein title */}
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-3">
        <div className="justify-self-start">
          <button
            type="button"
            className="rounded-lg border border-white/40 p-2 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="مینو"
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <span className="hidden items-center gap-2 text-sm text-white/90 md:inline-flex">
            <UserIcon className="h-4 w-4" />
            {user?.name || user?.email}
          </span>
        </div>

        <Link
          to="/"
          className="font-urdu justify-self-center text-center text-2xl font-bold leading-loose md:text-4xl"
        >
          وکالت اشاعت
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="justify-self-end inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-bold text-white hover:bg-emerald-600"
        >
          <LogoutIcon className="h-4 w-4" />
          <span className="hidden sm:inline">لاگ آؤٹ</span>
        </button>
      </div>

      {/* Navigation */}
      <nav className={`${open ? 'block' : 'hidden'} border-t border-white/20 md:block`}>
        <div className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 py-2">
          {links.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition ${
                  isActive ? 'bg-white font-bold text-[#667eea]' : 'text-white/90 hover:bg-white/15'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
