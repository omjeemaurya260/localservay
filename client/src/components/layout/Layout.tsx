import {
  Bell,
  Compass,
  History,
  Lock,
  Map,
  Menu,
  Shield,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import TrustCenterModal from '../ui/TrustCenterModal';

const baseNav = [
  { to: '/map', label: 'Live map', icon: Map },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/events', label: 'Events', icon: Compass },
  { to: '/history', label: 'History', icon: History },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [trustOpen, setTrustOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MODERATOR';
  const nav = isAdmin
    ? [...baseNav, { to: '/admin', label: 'Situation desk', icon: ShieldCheck }]
    : baseNav;

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-[#f5f7f4]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between px-4 lg:px-8">
          <Link to="/map" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#173b35] text-lg font-bold text-white shadow-sm">
              N
            </span>
            <span className="text-lg font-bold tracking-tight">
              Nazar<span className="text-[#d97745]">Local</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive ? 'bg-white text-[#173b35] shadow-sm' : 'text-slate-500 hover:text-slate-900'
                  }`
                }
              >
                <Icon size={16} />
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTrustOpen(true)}
              className="hidden lg:flex items-center gap-1 rounded-full border border-[#cfe1d5] bg-white px-2.5 py-1 text-xs font-bold text-[#286052] shadow-2xs hover:bg-[#e6efe9]"
            >
              <Shield size={13} />
              Trust & Safety
            </button>

            <span className="hidden rounded-full bg-[#e6efe9] px-3 py-1.5 text-xs font-bold text-[#286052] sm:block">
              DEMO MODE
            </span>

            <button
              aria-label="Notifications"
              onClick={() => navigate('/alerts')}
              className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 hover:bg-white"
            >
              <Bell size={18} />
            </button>

            <button
              onClick={() => navigate('/profile')}
              className="hidden items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-white sm:flex"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-[#dbe9df] text-sm font-bold text-[#286052]">
                {user?.name?.[0] ?? 'G'}
              </span>
              <span className="max-w-24 truncate text-sm font-semibold">{user?.name ?? 'Guest'}</span>
            </button>

            <button
              aria-label="Open menu"
              onClick={() => setOpen(!open)}
              className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white md:hidden"
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-slate-200 bg-white p-3 md:hidden space-y-1">
            {nav.map(({ to, label, icon: Icon }) => (
              <NavLink
                onClick={() => setOpen(false)}
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Icon size={17} />
                {label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                setOpen(false);
                setTrustOpen(true);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#286052] hover:bg-slate-50"
            >
              <Shield size={17} />
              Trust Center
            </button>
            <button
              onClick={logout}
              className="w-full px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 rounded-lg"
            >
              Sign out
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-6 lg:px-8">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-slate-200 bg-white p-2 md:hidden">
        {nav.slice(0, 3).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className="flex flex-col items-center gap-1 px-4 py-1 text-[10px] font-semibold text-slate-500"
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
        {isAdmin && (
          <NavLink
            to="/admin"
            className="flex flex-col items-center gap-1 px-4 py-1 text-[10px] font-semibold text-slate-500"
          >
            <ShieldCheck size={18} />
            Admin
          </NavLink>
        )}
        <NavLink
          to="/profile"
          className="flex flex-col items-center gap-1 px-4 py-1 text-[10px] font-semibold text-slate-500"
        >
          <UserRound size={18} />
          Profile
        </NavLink>
      </nav>

      <TrustCenterModal isOpen={trustOpen} onClose={() => setTrustOpen(false)} />
    </div>
  );
}
