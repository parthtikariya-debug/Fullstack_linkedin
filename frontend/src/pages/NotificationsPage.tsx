import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { api } from '../services/api';
import type { NotificationItem } from '../types';

export function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.listNotifications()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  const handleMarkRead = async (id: number) => {
    const updated = await api.markNotificationRead(id);
    setItems((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const handleMarkAll = async () => {
    await api.markAllNotificationsRead();
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Bell className="h-5 w-5 text-indigo-600" />
          Notifications
        </h1>
        {items.some((n) => !n.read) && (
          <button
            onClick={handleMarkAll}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1"
          >
            <CheckCheck className="h-4 w-4" /> Mark all as read
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-10 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          You're all caught up! No notifications yet.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-xs">
          {items.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && handleMarkRead(n.id)}
              className={`p-4 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                n.read ? 'bg-white hover:bg-slate-50' : 'bg-indigo-50/50 hover:bg-indigo-50'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-600 shrink-0" />}
                  <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                </div>
                {n.message && <p className="text-xs text-slate-600">{n.message}</p>}
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span>{new Date(n.createdAt).toLocaleString()}</span>
                  {n.link && (
                    <Link to={n.link} className="text-indigo-600 font-medium hover:underline">
                      View details →
                    </Link>
                  )}
                </div>
              </div>
              <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0">
                {n.type.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
