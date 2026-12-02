import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Building2,
  Edit3,
  FolderGit2,
  Heart,
  MessageSquare,
  Send,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { Post } from '../types';
import { Avatar } from './Avatar';
import { RoleBadge } from './RoleBadge';

interface PostCardProps {
  post: Post;
  onUpdated: (updated: Post) => void;
  onDeleted: (postId: number) => void;
}

export function PostCard({ post, onUpdated, onDeleted }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [liking, setLiking] = useState(false);

  const canModify =
    user && (user.id === post.authorId || user.role === 'PLATFORM_ADMIN');

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const updated = await api.toggleLike(post.id);
      onUpdated(updated);
    } finally {
      setLiking(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      const updated = await api.addComment(post.id, commentText.trim());
      onUpdated(updated);
      setCommentText('');
      setShowComments(true);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim()) return;
    const updated = await api.updatePost(post.id, {
      content: editContent.trim(),
      imageUrl: post.imageUrl,
      postType: post.postType,
      communityTag: post.communityTag,
    });
    onUpdated(updated);
    setEditing(false);
  };

  const handleDelete = async () => {
    await api.deletePost(post.id);
    onDeleted(post.id);
  };

  const timeStr = new Date(post.createdAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Link to={`/profile/${post.authorId}`}>
              <Avatar name={post.authorName} src={post.authorAvatar} size="md" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/profile/${post.authorId}`}
                  className="font-semibold text-sm text-slate-900 hover:text-indigo-700 hover:underline"
                >
                  {post.authorName}
                </Link>
                <RoleBadge role={post.authorRole} />
              </div>
              {post.authorHeadline && (
                <p className="text-xs text-slate-500 line-clamp-1">{post.authorHeadline}</p>
              )}
              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                <span>{timeStr}</span>
                {post.universityName && (
                  <Link
                    to={post.universityId ? `/universities/${post.universityId}` : '/universities'}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    <Building2 className="h-3 w-3" />
                    {post.universityName}
                  </Link>
                )}
                {post.communityTag && (
                  <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">
                    #{post.communityTag}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {post.postType === 'PROJECT' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full">
                <FolderGit2 className="h-3 w-3" /> Project
              </span>
            )}
            {post.postType === 'ACHIEVEMENT' && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                <Award className="h-3 w-3" /> Achievement
              </span>
            )}
            {canModify && (
              <>
                <button
                  onClick={() => setEditing(!editing)}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md hover:bg-slate-100"
                  title="Edit post"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  onClick={handleDelete}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50"
                  title="Delete post"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {editing ? (
          <div className="mt-3 space-y-2">
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:border-indigo-500 outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditing(false)}
                className="px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-3 py-1 text-xs font-medium bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
            {post.content}
          </p>
        )}
      </div>

      {post.imageUrl && (
        <div className="bg-slate-100 border-y border-slate-100 max-h-[420px] overflow-hidden flex items-center justify-center">
          <img
            src={post.imageUrl}
            alt="Post attachment"
            className="w-full object-cover max-h-[420px]"
          />
        </div>
      )}

      <div className="px-4 py-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span>{post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}</span>
        <button
          onClick={() => setShowComments(!showComments)}
          className="hover:text-indigo-600 hover:underline"
        >
          {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      <div className="px-2 py-1 border-t border-slate-100 grid grid-cols-2 gap-1">
        <button
          onClick={handleLike}
          disabled={liking}
          className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors ${
            post.likedByMe
              ? 'text-rose-600 bg-rose-50/70'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-rose-600' : ''}`} />
          {post.likedByMe ? 'Liked' : 'Like'}
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <MessageSquare className="h-4 w-4" />
          Comment
        </button>
      </div>

      {showComments && (
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 space-y-3">
          <form onSubmit={handleComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a thoughtful comment..."
              className="flex-1 bg-white border border-slate-200 rounded-full px-3.5 py-1.5 text-xs focus:border-indigo-500 outline-none"
            />
            <button
              type="submit"
              disabled={submittingComment || !commentText.trim()}
              className="px-3 py-1.5 bg-indigo-600 text-white rounded-full text-xs font-medium hover:bg-indigo-700 disabled:opacity-50 inline-flex items-center gap-1"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>

          {post.comments.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {post.comments.map((c) => (
                <div key={c.id} className="bg-white rounded-lg p-2.5 border border-slate-200/70">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      to={`/profile/${c.authorId}`}
                      className="text-xs font-semibold text-slate-900 hover:text-indigo-600"
                    >
                      {c.authorName}
                    </Link>
                    <span className="text-[10px] text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{c.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
