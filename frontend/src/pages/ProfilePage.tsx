import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  Briefcase,
  Building2,
  Check,
  Edit3,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Loader2,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { PostCard } from '../components/PostCard';
import { RoleBadge } from '../components/RoleBadge';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { ExperienceItem, Post, ProjectItem, University, User } from '../types';

export function ProfilePage() {
  const { id } = useParams();
  const { user: currentUser, refreshUser } = useAuth();
  const profileId = id ? Number(id) : currentUser?.id;

  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [universities, setUniversities] = useState<University[]>([]);
  const [connStatus, setConnStatus] = useState<{ id?: number; status: string; direction?: string }>({
    status: 'NONE',
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Edit form state
  const [fullName, setFullName] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [degree, setDegree] = useState('');
  const [department, setDepartment] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [achievementsText, setAchievementsText] = useState('');
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [saving, setSaving] = useState(false);

  const isMe = currentUser && profile && currentUser.id === profile.id;

  useEffect(() => {
    if (!profileId) return;
    setLoading(true);
    Promise.all([
      api.getUser(profileId),
      api.getUserPosts(profileId),
      api.listUniversities(),
      currentUser && currentUser.id !== profileId
        ? api.getConnectionStatus(profileId)
        : Promise.resolve({ status: 'SELF' }),
    ])
      .then(([u, p, unis, cs]) => {
        setProfile(u);
        setPosts(p);
        setUniversities(unis);
        setConnStatus(cs);
      })
      .finally(() => setLoading(false));
  }, [profileId, currentUser?.id]);

  const openEdit = () => {
    if (!profile) return;
    setFullName(profile.fullName);
    setHeadline(profile.headline || '');
    setBio(profile.bio || '');
    setUniversityId(profile.universityId ? String(profile.universityId) : '');
    setDegree(profile.degree || '');
    setDepartment(profile.department || '');
    setGraduationYear(profile.graduationYear ? String(profile.graduationYear) : '');
    setSkillsText((profile.skills || []).join(', '));
    setAchievementsText((profile.achievements || []).join('\n'));
    setProjects(profile.projects || []);
    setExperiences(profile.experiences || []);
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateMyProfile({
        fullName,
        headline,
        bio,
        universityId: universityId ? Number(universityId) : undefined,
        degree,
        department,
        graduationYear: graduationYear ? Number(graduationYear) : undefined,
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        achievements: achievementsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        projects,
        experiences,
      });
      setProfile(updated);
      await refreshUser();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleConnect = async () => {
    if (!profile) return;
    const res = await api.sendConnectionRequest(profile.id);
    setConnStatus({ id: res.id, status: res.status, direction: 'OUTGOING' });
  };

  const handleAccept = async () => {
    if (!connStatus.id) return;
    await api.acceptConnection(connStatus.id);
    setConnStatus({ ...connStatus, status: 'ACCEPTED' });
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 flex justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-slate-600">User not found.</div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="h-32 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-800" />
        <div className="px-6 pb-6 -mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="ring-4 ring-white rounded-full inline-block bg-white w-fit">
              <Avatar name={profile.fullName} src={profile.profilePictureUrl} size="xl" />
            </div>
            <div className="flex items-center gap-2">
              {isMe ? (
                <button
                  onClick={openEdit}
                  className="px-4 py-2 rounded-full border border-indigo-600 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit Profile
                </button>
              ) : (
                <>
                  {connStatus.status === 'NONE' || connStatus.status === 'REJECTED' ? (
                    <button
                      onClick={handleConnect}
                      className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <UserPlus className="h-3.5 w-3.5" /> Connect
                    </button>
                  ) : connStatus.status === 'PENDING' && connStatus.direction === 'INCOMING' ? (
                    <button
                      onClick={handleAccept}
                      className="px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Check className="h-3.5 w-3.5" /> Accept Request
                    </button>
                  ) : connStatus.status === 'PENDING' ? (
                    <span className="px-4 py-2 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                      Request Pending
                    </span>
                  ) : (
                    <span className="px-4 py-2 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold inline-flex items-center gap-1">
                      <Check className="h-3.5 w-3.5" /> Connected
                    </span>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{profile.fullName}</h1>
              <RoleBadge
                role={profile.role}
                verified={profile.universityVerified || profile.verified}
              />
            </div>
            {profile.headline && (
              <p className="text-sm text-slate-700 mt-1">{profile.headline}</p>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              {profile.universityName && (
                <Link
                  to={profile.universityId ? `/universities/${profile.universityId}` : '/universities'}
                  className="inline-flex items-center gap-1 text-indigo-700 font-medium hover:underline"
                >
                  <Building2 className="h-3.5 w-3.5" />
                  {profile.universityName}
                </Link>
              )}
              {(profile.degree || profile.department) && (
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5" />
                  {[profile.degree, profile.department, profile.graduationYear ? `'${String(profile.graduationYear).slice(-2)}` : null]
                    .filter(Boolean)
                    .join(' • ')}
                </span>
              )}
              {profile.companyName && (
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" />
                  {profile.companyName}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* About */}
      {profile.bio && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-2">About</h2>
          <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">{profile.bio}</p>
        </section>
      )}

      {/* Skills */}
      {profile.skills && profile.skills.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 text-xs font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {profile.experiences && profile.experiences.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-indigo-600" /> Experience
          </h2>
          <div className="space-y-4">
            {profile.experiences.map((exp, idx) => (
              <div key={idx} className="border-l-2 border-indigo-200 pl-4">
                <h3 className="text-sm font-semibold text-slate-900">{exp.title}</h3>
                <p className="text-xs font-medium text-slate-600">
                  {exp.company} {exp.duration ? `• ${exp.duration}` : ''}
                </p>
                {exp.description && (
                  <p className="text-xs text-slate-600 mt-1">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {profile.projects && profile.projects.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-indigo-600" /> Projects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {profile.projects.map((proj, idx) => (
              <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">{proj.title}</h3>
                  {proj.link && (
                    <a
                      href={proj.link}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                {proj.description && (
                  <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                )}
                {proj.techStack && (
                  <p className="text-[11px] font-medium text-indigo-700 mt-2">{proj.techStack}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Achievements */}
      {profile.achievements && profile.achievements.length > 0 && (
        <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-600" /> Achievements
          </h2>
          <ul className="space-y-1.5 list-disc list-inside text-sm text-slate-700">
            {profile.achievements.map((ach, idx) => (
              <li key={idx}>{ach}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Activity / Posts */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">Activity ({posts.length})</h2>
        {posts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-6 text-center text-xs text-slate-500">
            No posts shared yet.
          </div>
        ) : (
          posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onUpdated={(u) => setPosts((prev) => prev.map((p) => (p.id === u.id ? u : p)))}
              onDeleted={(pid) => setPosts((prev) => prev.filter((p) => p.id !== pid))}
            />
          ))
        )}
      </section>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Edit Profile</h2>
              <button onClick={() => setEditing(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">University</label>
                  <select
                    value={universityId}
                    onChange={(e) => setUniversityId(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="">None</option>
                    {universities.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">About / Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
                  <input
                    type="text"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Graduation Year</label>
                  <input
                    type="number"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  placeholder="Java, React, Machine Learning"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Achievements (one per line)
                </label>
                <textarea
                  rows={2}
                  value={achievementsText}
                  onChange={(e) => setAchievementsText(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              {/* Dynamic Projects */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Projects</label>
                  <button
                    type="button"
                    onClick={() =>
                      setProjects([...projects, { title: '', description: '', link: '', techStack: '' }])
                    }
                    className="text-xs font-medium text-indigo-600 inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Project
                  </button>
                </div>
                {projects.map((p, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex gap-2">
                      <input
                        placeholder="Project title"
                        value={p.title}
                        onChange={(e) => {
                          const next = [...projects];
                          next[idx] = { ...p, title: e.target.value };
                          setProjects(next);
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <input
                        placeholder="Tech stack"
                        value={p.techStack}
                        onChange={(e) => {
                          const next = [...projects];
                          next[idx] = { ...p, techStack: e.target.value };
                          setProjects(next);
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => setProjects(projects.filter((_, i) => i !== idx))}
                        className="text-rose-600 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      placeholder="Description"
                      value={p.description}
                      onChange={(e) => {
                        const next = [...projects];
                        next[idx] = { ...p, description: e.target.value };
                        setProjects(next);
                      }}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                    />
                  </div>
                ))}
              </div>

              {/* Dynamic Experiences */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">Experience</label>
                  <button
                    type="button"
                    onClick={() =>
                      setExperiences([
                        ...experiences,
                        { title: '', company: '', duration: '', description: '' },
                      ])
                    }
                    className="text-xs font-medium text-indigo-600 inline-flex items-center gap-1"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Experience
                  </button>
                </div>
                {experiences.map((exp, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex gap-2">
                      <input
                        placeholder="Role / Title"
                        value={exp.title}
                        onChange={(e) => {
                          const next = [...experiences];
                          next[idx] = { ...exp, title: e.target.value };
                          setExperiences(next);
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <input
                        placeholder="Company"
                        value={exp.company}
                        onChange={(e) => {
                          const next = [...experiences];
                          next[idx] = { ...exp, company: e.target.value };
                          setExperiences(next);
                        }}
                        className="flex-1 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <input
                        placeholder="Duration"
                        value={exp.duration}
                        onChange={(e) => {
                          const next = [...experiences];
                          next[idx] = { ...exp, duration: e.target.value };
                          setExperiences(next);
                        }}
                        className="w-28 px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => setExperiences(experiences.filter((_, i) => i !== idx))}
                        className="text-rose-600 p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg inline-flex items-center gap-1.5"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
