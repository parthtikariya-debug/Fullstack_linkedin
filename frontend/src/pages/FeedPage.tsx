import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  Calendar,
  FolderGit2,
  ImagePlus,
  Loader2,
  Megaphone,
  Send,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { RoleBadge } from '../components/RoleBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Announcement, EventItem, Post } from '../types';

export function FeedPage() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [scope, setScope] = useState<'all' | 'connections' | 'university'>('all');
  const [loading, setLoading] = useState(true);

  const [content, setContent] = useState('');
  const [postType, setPostType] = useState<'TEXT' | 'PROJECT' | 'ACHIEVEMENT'>('TEXT');
  const [communityTag, setCommunityTag] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState('');

  const loadFeed = async (selectedScope = scope, targetPage = 0, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    try {
      const data = await api.getFeed(selectedScope, targetPage, 5);
      setPosts((prev) => (append ? [...prev, ...data.content] : data.content));
      setPage(data.page);
      setHasNext(data.hasNext);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load feed');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadFeed(scope, 0, false);
  }, [scope]);

  useEffect(() => {
    api.getRecentAnnouncements().then(setAnnouncements).catch(() => {});
    api.listEvents({}).then((list) => setEvents(list.slice(0, 3))).catch(() => {});
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await api.uploadImage(file);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || posting) return;
    setPosting(true);
    setError('');
    try {
      const created = await api.createPost({
        content: content.trim(),
        imageUrl: imageUrl || undefined,
        postType: imageUrl && postType === 'TEXT' ? 'IMAGE' : postType,
        communityTag: communityTag.trim() || undefined,
      });
      setPosts((prev) => [created, ...prev]);
      setContent('');
      setImageUrl('');
      setCommunityTag('');
      setPostType('TEXT');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create post');
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Profile Card */}
      <aside className="lg:col-span-3 space-y-4">
        {user && (
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="h-16 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700" />
            <div className="px-4 pb-4 -mt-8 text-center">
              <div className="inline-block ring-4 ring-white rounded-full">
                <Avatar name={user.fullName} src={user.profilePictureUrl} size="lg" />
              </div>
              <Link
                to={`/profile/${user.id}`}
                className="block mt-2 font-bold text-slate-900 hover:text-indigo-700 hover:underline"
              >
                {user.fullName}
              </Link>
              <div className="mt-1 flex justify-center">
                <RoleBadge role={user.role} verified={user.universityVerified || user.verified} />
              </div>
              {user.headline && (
                <p className="mt-2 text-xs text-slate-600 line-clamp-2">{user.headline}</p>
              )}

              {user.universityName && (
                <Link
                  to={user.universityId ? `/universities/${user.universityId}` : '/universities'}
                  className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-700 hover:underline"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {user.universityName}
                </Link>
              )}

              <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <Link
                  to={`/profile/${user.id}`}
                  className="py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
                >
                  My Profile
                </Link>
                <Link
                  to="/network"
                  className="py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium"
                >
                  My Network
                </Link>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Center Column: Composer + Feed */}
      <main className="lg:col-span-6 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
          <form onSubmit={handleCreatePost} className="space-y-3">
            <div className="flex gap-3">
              {user && <Avatar name={user.fullName} src={user.profilePictureUrl} size="md" />}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                placeholder="Share a project, internship update, or academic milestone..."
                className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 focus:bg-white p-3 text-sm focus:border-indigo-500 outline-none transition-colors"
              />
            </div>

            {imageUrl && (
              <div className="relative rounded-lg overflow-hidden border border-slate-200 max-h-60">
                <img src={imageUrl} alt="Upload preview" className="w-full object-cover max-h-60" />
                <button
                  type="button"
                  onClick={() => setImageUrl('')}
                  className="absolute top-2 right-2 p-1 bg-slate-900/70 text-white rounded-full hover:bg-slate-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4 text-emerald-600" />}
                  Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>

                <button
                  type="button"
                  onClick={() => setPostType(postType === 'PROJECT' ? 'TEXT' : 'PROJECT')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    postType === 'PROJECT'
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <FolderGit2 className="h-4 w-4" /> Project
                </button>

                <button
                  type="button"
                  onClick={() => setPostType(postType === 'ACHIEVEMENT' ? 'TEXT' : 'ACHIEVEMENT')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    postType === 'ACHIEVEMENT'
                      ? 'bg-amber-50 text-amber-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Award className="h-4 w-4" /> Achievement
                </button>

                <input
                  type="text"
                  value={communityTag}
                  onChange={(e) => setCommunityTag(e.target.value)}
                  placeholder="#community"
                  className="w-28 px-2.5 py-1 text-xs border border-slate-200 rounded-lg outline-none focus:border-indigo-400"
                />
              </div>

              <button
                type="submit"
                disabled={posting || !content.trim()}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-full inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                {posting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Post
              </button>
            </div>
          </form>
        </div>

        {/* Feed Filter Tabs */}
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: 'Personalized Feed' },
            { id: 'connections', label: 'Connections' },
            { id: 'university', label: 'My University' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setScope(tab.id as typeof scope)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                scope === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 flex justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
          </div>
        ) : posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No posts in this feed yet.</p>
            <p className="text-xs text-slate-500 mt-1">
              Connect with classmates or share your first post above!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
                }
                onDeleted={(id) => setPosts((prev) => prev.filter((p) => p.id !== id))}
              />
            ))}
            {hasNext && (
              <div className="flex justify-center pt-2">
                <button
                  onClick={() => loadFeed(scope, page + 1, true)}
                  disabled={loadingMore}
                  className="px-5 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-indigo-700 inline-flex items-center gap-1.5 shadow-xs disabled:opacity-60"
                >
                  {loadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Load more posts
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Right Sidebar: University Announcements & Upcoming Events */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Megaphone className="h-4 w-4 text-indigo-600" />
              Campus Announcements
            </h2>
            <Link to="/universities" className="text-xs text-indigo-600 hover:underline">
              All
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-xs text-slate-500">No announcements yet.</p>
          ) : (
            <div className="space-y-3">
              {announcements.slice(0, 4).map((a) => (
                <Link
                  key={a.id}
                  to={`/universities/${a.universityId}`}
                  className="block p-2.5 rounded-lg bg-slate-50 hover:bg-indigo-50/60 transition-colors border border-slate-100"
                >
                  <p className="text-[11px] font-semibold text-indigo-700">{a.universityName}</p>
                  <p className="text-xs font-semibold text-slate-900 mt-0.5 line-clamp-1">{a.title}</p>
                  <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{a.content}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-emerald-600" />
              Upcoming Events
            </h2>
            <Link to="/events" className="text-xs text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          {events.length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming events.</p>
          ) : (
            <div className="space-y-2.5">
              {events.map((ev) => (
                <Link
                  key={ev.id}
                  to="/events"
                  className="block p-2.5 rounded-lg bg-slate-50 hover:bg-emerald-50/50 transition-colors border border-slate-100"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                    {ev.eventType}
                  </span>
                  <p className="text-xs font-semibold text-slate-900 line-clamp-1">{ev.title}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {ev.startTime} • {ev.attendeeCount} going
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
