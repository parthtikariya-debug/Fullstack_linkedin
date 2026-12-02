import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Loader2, Search, UserCheck, UserPlus, Users, X } from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { RoleBadge } from '../components/RoleBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ConnectionItem, User } from '../types';

export function NetworkPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';

  const [q, setQ] = useState(initialQ);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [people, setPeople] = useState<User[]>([]);
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [incoming, setIncoming] = useState<ConnectionItem[]>([]);
  const [outgoing, setOutgoing] = useState<ConnectionItem[]>([]);
  const [userMap, setUserMap] = useState<Record<number, User>>({});
  const [loading, setLoading] = useState(true);

  const loadAll = async (query = q, role = roleFilter) => {
    setLoading(true);
    try {
      const [searchRes, conns, inc, out] = await Promise.all([
        api.searchUsers({ q: query, role }),
        api.getConnections(),
        api.getIncomingRequests(),
        api.getOutgoingRequests(),
      ]);
      setPeople(searchRes.filter((u) => u.id !== user?.id));
      setConnections(conns);
      setIncoming(inc);
      setOutgoing(out);

      const ids = new Set<number>();
      conns.forEach((c) => {
        ids.add(c.requesterId);
        ids.add(c.receiverId);
      });
      inc.forEach((c) => ids.add(c.requesterId));
      out.forEach((c) => ids.add(c.receiverId));
      if (user) ids.delete(user.id);

      const batch = await api.getUsersBatch(Array.from(ids));
      const map: Record<number, User> = {};
      batch.forEach((u) => {
        map[u.id] = u;
      });
      setUserMap(map);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll(initialQ, roleFilter);
  }, [initialQ]);

  const connectedIds = new Set(
    connections.map((c) => (c.requesterId === user?.id ? c.receiverId : c.requesterId))
  );
  const outgoingIds = new Set(outgoing.map((c) => c.receiverId));
  const incomingMap = new Map(incoming.map((c) => [c.requesterId, c]));

  const handleConnect = async (targetId: number) => {
    const created = await api.sendConnectionRequest(targetId);
    setOutgoing((prev) => [created, ...prev]);
  };

  const handleAccept = async (connId: number) => {
    const accepted = await api.acceptConnection(connId);
    setIncoming((prev) => prev.filter((c) => c.id !== connId));
    setConnections((prev) => [accepted, ...prev]);
  };

  const handleReject = async (connId: number) => {
    await api.rejectConnection(connId);
    setIncoming((prev) => prev.filter((c) => c.id !== connId));
  };

  const handleRemove = async (connId: number) => {
    await api.removeConnection(connId);
    setConnections((prev) => prev.filter((c) => c.id !== connId));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Incoming Requests */}
      {incoming.length > 0 && (
        <section className="bg-white rounded-xl border border-indigo-200 p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-3">
            Pending Invitations ({incoming.length})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {incoming.map((req) => {
              const requester = userMap[req.requesterId];
              if (!requester) return null;
              return (
                <div
                  key={req.id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Link to={`/profile/${requester.id}`}>
                      <Avatar name={requester.fullName} src={requester.profilePictureUrl} size="md" />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        to={`/profile/${requester.id}`}
                        className="font-semibold text-sm text-slate-900 hover:text-indigo-600 truncate block"
                      >
                        {requester.fullName}
                      </Link>
                      <p className="text-xs text-slate-500 truncate">{requester.headline}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleReject(req.id)}
                      className="p-1.5 rounded-full border border-slate-300 text-slate-500 hover:bg-slate-100"
                      title="Ignore"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleAccept(req.id)}
                      className="px-3 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* My Connections */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-600" />
          My Connections ({connections.length})
        </h2>
        {connections.length === 0 ? (
          <p className="text-xs text-slate-500">
            You haven't connected with anyone yet. Discover classmates and alumni below!
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {connections.map((c) => {
              const otherId = c.requesterId === user?.id ? c.receiverId : c.requesterId;
              const other = userMap[otherId];
              if (!other) return null;
              return (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Link to={`/profile/${other.id}`}>
                      <Avatar name={other.fullName} src={other.profilePictureUrl} size="md" />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        to={`/profile/${other.id}`}
                        className="font-semibold text-sm text-slate-900 hover:text-indigo-600 truncate block"
                      >
                        {other.fullName}
                      </Link>
                      <p className="text-[11px] text-slate-500 truncate">
                        {other.universityName || other.companyName || other.role}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemove(c.id)}
                    className="text-[11px] text-slate-400 hover:text-rose-600 px-2 py-1"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Discover People */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Discover Students, Alumni & Recruiters</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadAll(q, roleFilter);
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Name, skill, university..."
                className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value);
                loadAll(q, e.target.value);
              }}
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
            >
              <option value="ALL">All Roles</option>
              <option value="STUDENT">Students</option>
              <option value="ALUMNI">Alumni</option>
              <option value="RECRUITER">Recruiters</option>
              <option value="UNIVERSITY_ADMIN">University Admins</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              Search
            </button>
          </form>
        </div>

        {loading ? (
          <div className="p-10 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : people.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            No matching profiles found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {people.map((person) => {
              const isConnected = connectedIds.has(person.id);
              const isOutgoing = outgoingIds.has(person.id);
              const incReq = incomingMap.get(person.id);

              return (
                <div
                  key={person.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start gap-3">
                      <Link to={`/profile/${person.id}`}>
                        <Avatar name={person.fullName} src={person.profilePictureUrl} size="lg" />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/profile/${person.id}`}
                          className="font-bold text-sm text-slate-900 hover:text-indigo-700 hover:underline block truncate"
                        >
                          {person.fullName}
                        </Link>
                        <div className="mt-1">
                          <RoleBadge
                            role={person.role}
                            verified={person.universityVerified || person.verified}
                          />
                        </div>
                      </div>
                    </div>
                    {person.headline && (
                      <p className="text-xs text-slate-600 mt-2.5 line-clamp-2">{person.headline}</p>
                    )}
                    {person.universityName && (
                      <p className="text-[11px] font-medium text-indigo-700 mt-1.5">
                        {person.universityName}
                      </p>
                    )}
                    {person.skills && person.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {person.skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    {isConnected ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <UserCheck className="h-3.5 w-3.5" /> Connected
                      </span>
                    ) : incReq ? (
                      <button
                        onClick={() => handleAccept(incReq.id)}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                      >
                        Accept Request
                      </button>
                    ) : isOutgoing ? (
                      <span className="text-xs font-medium text-slate-500">Request Sent</span>
                    ) : (
                      <button
                        onClick={() => handleConnect(person.id)}
                        className="w-full py-1.5 rounded-lg border border-indigo-600 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold inline-flex items-center justify-center gap-1"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Connect
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
