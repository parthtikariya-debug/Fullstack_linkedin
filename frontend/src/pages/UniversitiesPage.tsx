import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Globe, Loader2, MapPin, Plus, Search, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { University } from '../types';

export function UniversitiesPage() {
  const { user } = useAuth();
  const [universities, setUniversities] = useState<University[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [domain, setDomain] = useState('');
  const [location, setLocation] = useState('');
  const [website, setWebsite] = useState('');
  const [description, setDescription] = useState('');
  const [departments, setDepartments] = useState('');
  const [communities, setCommunities] = useState('');
  const [creating, setCreating] = useState(false);

  const load = (query = q) => {
    setLoading(true);
    api.listUniversities(query)
      .then(setUniversities)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load('');
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await api.createUniversity({
        name,
        shortName,
        domain,
        location,
        website,
        description,
        departments: departments.split(',').map((s) => s.trim()).filter(Boolean),
        communities: communities.split(',').map((s) => s.trim()).filter(Boolean),
      });
      setUniversities((prev) => [created, ...prev]);
      setShowCreate(false);
      setName('');
      setShortName('');
      setDomain('');
      setLocation('');
      setWebsite('');
      setDescription('');
    } finally {
      setCreating(false);
    }
  };

  const canCreate = user && (user.role === 'UNIVERSITY_ADMIN' || user.role === 'PLATFORM_ADMIN');

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Universities & Campuses</h1>
          <p className="text-sm text-slate-600">
            Explore verified institutions, departments, student communities, and announcements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              load(q);
            }}
            className="relative"
          >
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search universities..."
              className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
            />
          </form>

          {canCreate && (
            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Register University
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="p-12 flex justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
        </div>
      ) : universities.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No universities found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {universities.map((uni) => (
            <Link
              key={uni.id}
              to={`/universities/${uni.id}`}
              className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md hover:border-indigo-200 transition-all overflow-hidden flex flex-col"
            >
              <div className="h-20 bg-gradient-to-r from-indigo-600 to-blue-700 p-4 flex items-end justify-between">
                <div className="h-12 w-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-indigo-700 font-bold text-lg">
                  {uni.shortName || uni.name.slice(0, 2).toUpperCase()}
                </div>
                {uni.verified ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/95 text-emerald-700 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                  </span>
                ) : (
                  <span className="text-[11px] font-medium bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                    Pending Verification
                  </span>
                )}
              </div>

              <div className="p-4 flex-1 flex flex-col">
                <h2 className="font-bold text-base text-slate-900">{uni.name}</h2>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500">
                  {uni.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {uni.location}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {uni.memberCount} members
                  </span>
                </div>
                {uni.description && (
                  <p className="mt-2.5 text-xs text-slate-600 line-clamp-2 flex-1">
                    {uni.description}
                  </p>
                )}

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-indigo-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" /> {uni.departments.length} departments
                  </span>
                  {uni.domain && (
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Globe className="h-3 w-3" /> {uni.domain}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Register University</h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">University Name</label>
                  <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Short Name</label>
                  <input value={shortName} onChange={(e) => setShortName(e.target.value)} placeholder="MIT" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Domain</label>
                  <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="mit.edu" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Cambridge, MA" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Website</label>
                <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Departments (comma-separated)</label>
                <input value={departments} onChange={(e) => setDepartments(e.target.value)} placeholder="Computer Science, Robotics" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Communities / Batches (comma-separated)</label>
                <input value={communities} onChange={(e) => setCommunities(e.target.value)} placeholder="Class of 2026, AI Club" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                  {creating ? 'Creating...' : 'Create University'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
