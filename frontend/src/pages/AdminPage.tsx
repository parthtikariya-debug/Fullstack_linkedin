import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Loader2, Shield, Trash2, Users } from 'lucide-react';
import { RoleBadge } from '../components/RoleBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { AdminStats, Post, University, User } from '../types';

export function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [pendingUnis, setPendingUnis] = useState<University[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.adminStats(),
      api.adminUsers(),
      api.adminPendingUniversities(),
      api.getFeed('all', 0, 20),
    ])
      .then(([s, u, pu, p]) => {
        setStats(s);
        setUsers(u);
        setPendingUnis(pu);
        setPosts(p.content);
      })
      .finally(() => setLoading(false));
  }, []);

  if (user?.role !== 'PLATFORM_ADMIN') {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center text-sm text-rose-600">
        Access denied. Platform Administrator role required.
      </div>
    );
  }

  const verifyUniversity = async (id: number) => {
    await api.adminVerifyUniversity(id);
    setPendingUnis((prev) => prev.filter((u) => u.id !== id));
    if (stats) {
      setStats({
        ...stats,
        verifiedUniversities: stats.verifiedUniversities + 1,
        pendingUniversities: Math.max(0, stats.pendingUniversities - 1),
      });
    }
  };

  const rejectUniversity = async (id: number) => {
    await api.adminDeleteUniversity(id);
    setPendingUnis((prev) => prev.filter((u) => u.id !== id));
  };

  const toggleUserActive = async (target: User) => {
    const updated = await api.adminUpdateUser(target.id, { active: !target.active });
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const toggleUserVerified = async (target: User) => {
    const updated = await api.adminUpdateUser(target.id, {
      verified: !target.verified,
      universityVerified: !target.universityVerified,
    });
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  };

  const deletePostModeration = async (postId: number) => {
    await api.deletePost(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center gap-2">
        <Shield className="h-6 w-6 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Administration</h1>
          <p className="text-xs text-slate-600">
            Verify universities, manage user accounts, and moderate community posts.
          </p>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Users', value: stats.totalUsers },
            { label: 'Students & Alumni', value: stats.totalStudents + stats.totalAlumni },
            { label: 'Verified Universities', value: stats.verifiedUniversities },
            { label: 'Pending Universities', value: stats.pendingUniversities },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Pending Universities */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3">
          University Verification Queue ({pendingUnis.length})
        </h2>
        {pendingUnis.length === 0 ? (
          <p className="text-xs text-slate-500">All registered universities are verified.</p>
        ) : (
          <div className="space-y-3">
            {pendingUnis.map((uni) => (
              <div
                key={uni.id}
                className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{uni.name}</h3>
                  <p className="text-xs text-slate-500">
                    {uni.location} • Domain: {uni.domain || 'N/A'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => verifyUniversity(uni.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Verify
                  </button>
                  <button
                    onClick={() => rejectUniversity(uni.id)}
                    className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* User Management */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs overflow-x-auto">
        <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
          <Users className="h-4 w-4 text-indigo-600" />
          User Management ({users.length})
        </h2>
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">University</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="py-2.5 pr-4 font-semibold text-slate-900">
                  <Link to={`/profile/${u.id}`} className="hover:text-indigo-600 hover:underline">
                    {u.fullName}
                  </Link>
                </td>
                <td className="py-2.5 pr-4 text-slate-600">{u.email}</td>
                <td className="py-2.5 pr-4">
                  <RoleBadge role={u.role} verified={u.verified} />
                </td>
                <td className="py-2.5 pr-4 text-slate-600">{u.universityName || '—'}</td>
                <td className="py-2.5 pr-4">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {u.active ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="py-2.5 text-right space-x-2">
                  <button
                    onClick={() => toggleUserVerified(u)}
                    className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium"
                  >
                    {u.verified ? 'Unverify' : 'Verify'}
                  </button>
                  {u.role !== 'PLATFORM_ADMIN' && (
                    <button
                      onClick={() => toggleUserActive(u)}
                      className={`px-2.5 py-1 rounded font-medium ${
                        u.active
                          ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {u.active ? 'Suspend' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Content Moderation */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900 mb-3">
          Recent Posts Moderation ({posts.length})
        </h2>
        <div className="space-y-2.5">
          {posts.slice(0, 10).map((p) => (
            <div
              key={p.id}
              className="p-3 rounded-lg border border-slate-200 flex items-start justify-between gap-3"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {p.authorName} <span className="text-slate-400">• {p.postType}</span>
                </p>
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">{p.content}</p>
              </div>
              <button
                onClick={() => deletePostModeration(p.id)}
                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-md shrink-0"
                title="Remove post"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
