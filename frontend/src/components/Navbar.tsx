import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  Calendar,
  Home,
  LogOut,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Avatar } from './Avatar';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const loadUnread = () => {
      api.unreadNotificationCount()
        .then((res) => active && setUnreadCount(res.count))
        .catch(() => {});
    };
    loadUnread();
    const timer = setInterval(loadUnread, 20000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [user, location.pathname]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;
    navigate(`/network?q=${encodeURIComponent(search.trim())}`);
  };

  if (!user) return null;

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/network', label: 'Network', icon: Users },
    { to: '/universities', label: 'Universities', icon: Building2 },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/events', label: 'Events', icon: Calendar },
    { to: '/notifications', label: 'Alerts', icon: Bell, badge: unreadCount },
  ];

  if (user.role === 'PLATFORM_ADMIN') {
    navItems.push({ to: '/admin', label: 'Admin', icon: Shield });
  }

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-700 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:scale-105 transition-transform">
              S
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 hidden sm:inline">
              Sphere
            </span>
          </Link>

          <form onSubmit={handleSearch} className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students, alumni, skills..."
              className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-100 hover:bg-slate-200/70 focus:bg-white border border-transparent focus:border-indigo-400 rounded-md outline-none transition-colors"
            />
          </form>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative flex flex-col items-center justify-center px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'text-indigo-700 bg-indigo-50/70'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-tight">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </div>
                <span className="hidden md:inline mt-0.5">{item.label}</span>
              </Link>
            );
          })}

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

          <Link
            to={`/profile/${user.id}`}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors"
          >
            <Avatar name={user.fullName} src={user.profilePictureUrl} size="sm" />
            <span className="text-xs font-medium text-slate-700 hidden lg:inline max-w-[110px] truncate">
              {user.fullName}
            </span>
          </Link>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            title="Sign out"
            className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </header>
  );
}
