import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  InboxIcon,
  ListIcon,
  SendIcon,
  TableIcon,
  FolderPlusIcon,
  FolderIcon,
  CogIcon,
} from '../components/Icons';

const cards = [
  { to: '/amad/add', title: 'ڈاک آمد اندراج', note: 'نئی آمد ریکارڈ کریں', Icon: InboxIcon },
  { to: '/amad/list', title: 'ڈاک آمد فہرست', note: 'آمد شدہ ڈاک دیکھیں', Icon: ListIcon },
  { to: '/rawangi/add', title: 'روانگی ڈاک اندراج', note: 'روانگی درج کریں', Icon: SendIcon },
  { to: '/rawangi/list', title: 'روانگی ڈاک فہرست', note: 'روانگی کا ریکارڈ', Icon: TableIcon },
  { to: '/file/add', title: 'دفتر فائل اندراج', note: 'نئی فائل شامل کریں', Icon: FolderPlusIcon },
  { to: '/file/list', title: 'دفتر فائل فہرست', note: 'دفتر کی فائلیں', Icon: FolderIcon },
  { to: '/settings', title: 'پروفائل سیٹنگ', note: 'نام اور پاس ورڈ', Icon: CogIcon },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="font-urdu text-4xl font-bold leading-loose text-[#667eea] md:text-5xl">وکالت اشاعت</h1>
        <p className="mt-1 text-gray-600">تحریک جدید انجمن احمدیہ ربوہ پاکستان</p>
        <p className="mt-3 text-sm text-gray-500">خوش آمدید، {user?.name || user?.email}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ to, title, note, Icon }) => (
          <Link
            key={to}
            to={to}
            className="card group flex items-center gap-4 p-5 transition hover:-translate-y-1 hover:border hover:border-[#667eea]"
          >
            <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white">
              <Icon className="h-6 w-6" />
            </span>
            <span className="flex flex-col">
              <span className="text-lg font-bold text-gray-700 group-hover:text-[#667eea]">{title}</span>
              <span className="text-sm text-gray-500">{note}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
