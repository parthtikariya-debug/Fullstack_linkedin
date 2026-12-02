import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Globe,
  Loader2,
  MapPin,
  Megaphone,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { RoleBadge } from '../components/RoleBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Announcement, Post, University, User } from '../types';

export function UniversityDetailPage() {
  const { id } = useParams();
  const uniId = Number(id);
  const { user } = useAuth();

  const [university, setUniversity] = useState<University | null>(null);
  const [members, setMembers] = useState<User[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'announcements' | 'feed' | 'members'>('announcements');

  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annCategory, setAnnCategory] = useState('GENERAL');
  const [postingAnn, setPostingAnn] = useState(false);

  useEffect(() => {
    if (!uniId) return;
    setLoading(true);
    Promise.all([
      api.getUniversity(uniId),
      api.getUniversityMembers(uniId),
      api.getUniversityAnnouncements(uniId),
      api.getUniversityPosts(uniId),
    ])
      .then(([u, m, a, p]) => {
        setUniversity(u);
        setMembers(m);
        setAnnouncements(a);
        setPosts(p);
      })
      .finally(() => setLoading(false));
  }, [uniId]);

  const isUniAdmin =
    user &&
    university &&
    (user.role === 'PLATFORM_ADMIN' ||
      (user.role === 'UNIVERSITY_ADMIN' && user.universityId === university.id) ||
      user.id === university.adminUserId);

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;
    setPostingAnn(true);
    try {
      const created = await api.createAnnouncement(uniId, {
        title: annTitle,
        content: annContent,
        category: annCategory,
      });
      setAnnouncements((prev) => [created, ...prev]);
      setAnnTitle('');
      setAnnContent('');
    } finally {
      setPostingAnn(false);
    }
  };

  const handleVerifyStudent = async (targetUserId: number) => {
    const updated = await api.verifyStudent(uniId, targetUserId);
    setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  };

  if (loading) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!university) {
    return <div className="p-12 text-center text-slate-600">University not found.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-900" />
        <div className="px-6 pb-6 -mt-10">
          <div className="h-20 w-20 rounded-2xl bg-white shadow-md border border-slate-200 flex items-center justify-center text-indigo-700 font-bold text-2xl">
            {university.shortName || university.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-slate-900">{university.name}</h1>
                {university.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified University
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs text-slate-500">
                {university.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {university.location}
                  </span>
                )}
                {university.domain && (
                  <span className="inline-flex items-center gap-1">
                    <Globe className="h-3.5 w-3.5" /> @{university.domain}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" /> {members.length} members
                </span>
              </div>
            </div>
          </div>

          {university.description && (
            <p className="mt-3 text-sm text-slate-700">{university.description}</p>
          )}

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Departments
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {university.departments.map((d) => (
                  <span key={d} className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Communities & Batches
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {university.communities.map((c) => (
                  <span key={c} className="text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'announcements', label: `Announcements (${announcements.length})` },
          { id: 'feed', label: `Campus Posts (${posts.length})` },
          { id: 'members', label: `Students & Alumni (${members.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'announcements' && (
        <div className="space-y-4">
          {isUniAdmin && (
            <form
              onSubmit={handlePostAnnouncement}
              className="bg-white rounded-xl border border-indigo-200 p-4 space-y-3 shadow-xs"
            >
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-indigo-600" />
                Post Official Announcement
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Announcement title"
                  className="sm:col-span-2 px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
                <select
                  value={annCategory}
                  onChange={(e) => setAnnCategory(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                >
                  <option value="GENERAL">General</option>
                  <option value="ACADEMIC">Academic</option>
                  <option value="CAREER">Career</option>
                  <option value="EVENT">Event</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={annContent}
                onChange={(e) => setAnnContent(e.target.value)}
                placeholder="Write official details for students and alumni..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={postingAnn}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Publish Announcement
                </button>
              </div>
            </form>
          )}

          {announcements.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No announcements posted yet.
            </div>
          ) : (
            announcements.map((a) => (
              <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    {a.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(a.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-2">{a.title}</h3>
                <p className="text-sm text-slate-700 mt-1 whitespace-pre-line">{a.content}</p>
                <p className="text-xs text-slate-400 mt-3">Posted by {a.authorName}</p>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'feed' && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-xs text-slate-500">
              No campus posts yet.
            </div>
          ) : (
            posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                onUpdated={(u) => setPosts((prev) => prev.map((x) => (x.id === u.id ? u : x)))}
                onDeleted={(pid) => setPosts((prev) => prev.filter((x) => x.id !== pid))}
              />
            ))
          )}
        </div>
      )}

      {tab === 'members' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Link to={`/profile/${m.id}`}>
                  <Avatar name={m.fullName} src={m.profilePictureUrl} size="md" />
                </Link>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/profile/${m.id}`}
                      className="font-semibold text-sm text-slate-900 hover:text-indigo-600 truncate"
                    >
                      {m.fullName}
                    </Link>
                    <RoleBadge role={m.role} verified={m.universityVerified} />
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {m.degree || m.headline || m.department}
                  </p>
                </div>
              </div>

              {isUniAdmin && !m.universityVerified && (
                <button
                  onClick={() => handleVerifyStudent(m.id)}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1"
                >
                  <ShieldCheck className="h-3.5 w-3.5" /> Verify
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
