import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-6 md:px-4 md:py-8">
        <Outlet />
      </main>
      <footer className="mt-8 bg-[#343a40] py-5 text-center text-sm text-gray-300">
        <p>© {new Date().getFullYear()} وکالت اشاعت — ایشاعت ڈیٹا ہب</p>
      </footer>
    </div>
  );
}
