import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { JobApplication, JobListing, MyApplicationItem } from '../types';

export function JobsPage() {
  const { user } = useAuth();
  const isRecruiterOrAdmin =
    user && ['RECRUITER', 'UNIVERSITY_ADMIN', 'PLATFORM_ADMIN'].includes(user.role);
  const canApply = user && (user.role === 'STUDENT' || user.role === 'ALUMNI');

  const [tab, setTab] = useState<'browse' | 'my-apps' | 'manage'>('browse');
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [myApps, setMyApps] = useState<MyApplicationItem[]>([]);
  const [myListings, setMyListings] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState('');
  const [jobType, setJobType] = useState('ALL');
  const [remoteOnly, setRemoteOnly] = useState(false);

  // Apply modal
  const [applyingJob, setApplyingJob] = useState<JobListing | null>(null);
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  // Create job modal
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(user?.companyName || '');
  const [description, setDescription] = useState('');
  const [newType, setNewType] = useState('INTERNSHIP');
  const [location, setLocation] = useState('');
  const [remote, setRemote] = useState(false);
  const [salaryRange, setSalaryRange] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [deadline, setDeadline] = useState('');
  const [creatingJob, setCreatingJob] = useState(false);

  // Applicants drawer
  const [selectedJob, setSelectedJob] = useState<JobListing | null>(null);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const data = await api.listJobs({ q, type: jobType, remote: remoteOnly });
      setJobs(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
    api.myApplications().then(setMyApps).catch(() => {});
    if (isRecruiterOrAdmin) {
      api.myJobListings().then(setMyListings).catch(() => {});
    }
  }, [tab]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    setSubmittingApp(true);
    try {
      await api.applyJob(applyingJob.id, { resumeUrl, coverLetter });
      setJobs((prev) =>
        prev.map((j) =>
          j.id === applyingJob.id
            ? { ...j, appliedByMe: true, myApplicationStatus: 'APPLIED', applicantCount: j.applicantCount + 1 }
            : j
        )
      );
      setApplyingJob(null);
      setResumeUrl('');
      setCoverLetter('');
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingJob(true);
    try {
      const created = await api.createJob({
        title,
        companyName,
        description,
        jobType: newType,
        location,
        remote,
        salaryRange,
        skillsRequired: skillsText.split(',').map((s) => s.trim()).filter(Boolean),
        deadline,
      });
      setJobs((prev) => [created, ...prev]);
      setMyListings((prev) => [created, ...prev]);
      setShowCreate(false);
      setTitle('');
      setDescription('');
    } finally {
      setCreatingJob(false);
    }
  };

  const viewApplicants = async (job: JobListing) => {
    setSelectedJob(job);
    const list = await api.jobApplicants(job.id);
    setApplicants(list);
  };

  const updateStatus = async (appId: number, status: string) => {
    const updated = await api.updateApplicationStatus(appId, status);
    setApplicants((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Jobs & Internships</h1>
          <p className="text-sm text-slate-600">
            Curated internships, research roles, and early-career opportunities for students & alumni.
          </p>
        </div>

        {isRecruiterOrAdmin && (
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 self-start"
          >
            <Plus className="h-4 w-4" /> Post Opportunity
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTab('browse')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'browse'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-slate-600 border border-slate-200'
          }`}
        >
          Browse Opportunities
        </button>
        {canApply && (
          <button
            onClick={() => setTab('my-apps')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'my-apps'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            My Applications ({myApps.length})
          </button>
        )}
        {isRecruiterOrAdmin && (
          <button
            onClick={() => setTab('manage')}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${
              tab === 'manage'
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Manage Listings ({myListings.length})
          </button>
        )}
      </div>

      {tab === 'browse' && (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadJobs();
            }}
            className="bg-white rounded-xl border border-slate-200 p-3 flex flex-wrap items-center gap-3"
          >
            <div className="relative flex-1 min-w-[200px]">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search role, company, or skill..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-indigo-500"
              />
            </div>
            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className="px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="ALL">All Types</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
            </select>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={(e) => setRemoteOnly(e.target.checked)}
                className="rounded text-indigo-600"
              />
              Remote only
            </label>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
            >
              Filter
            </button>
          </form>

          {loading ? (
            <div className="p-10 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
            </div>
          ) : jobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No opportunities match your filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {job.jobType.replace('_', ' ')}
                        </span>
                        <h2 className="text-base font-bold text-slate-900 mt-2">{job.title}</h2>
                        <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5 mt-0.5">
                          <Building2 className="h-3.5 w-3.5 text-slate-400" />
                          {job.companyName}
                        </p>
                      </div>
                      {job.salaryRange && (
                        <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                          {job.salaryRange}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      {job.location && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </span>
                      )}
                      {job.remote && (
                        <span className="text-emerald-700 font-medium">Remote Friendly</span>
                      )}
                      {job.deadline && <span>Deadline: {job.deadline}</span>}
                    </div>

                    <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed">
                      {job.description}
                    </p>

                    {job.skillsRequired.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.skillsRequired.map((s) => (
                          <span
                            key={s}
                            className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {job.applicantCount} {job.applicantCount === 1 ? 'applicant' : 'applicants'}
                    </span>

                    {canApply ? (
                      job.appliedByMe ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {job.myApplicationStatus || 'APPLIED'}
                        </span>
                      ) : (
                        <button
                          onClick={() => setApplyingJob(job)}
                          className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg"
                        >
                          Apply Now
                        </button>
                      )
                    ) : (
                      <span className="text-[11px] font-medium text-slate-400">
                        Open to Students & Alumni
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'my-apps' && (
        <div className="space-y-3">
          {myApps.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              You haven't applied to any roles yet.
            </div>
          ) : (
            myApps.map(({ application, job }) => (
              <div
                key={application.id}
                className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    {job?.title || `Job #${application.jobId}`}
                  </h3>
                  <p className="text-xs text-slate-600">
                    {job?.companyName} • Applied {new Date(application.appliedAt).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {application.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'manage' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Your Job Listings</h2>
            {myListings.length === 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-6 text-xs text-slate-500">
                No listings posted yet.
              </div>
            ) : (
              myListings.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{job.title}</h3>
                    <p className="text-xs text-slate-500">
                      {job.companyName} • {job.applicantCount} applicants
                    </p>
                  </div>
                  <button
                    onClick={() => viewApplicants(job)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Users className="h-3.5 w-3.5" /> Review
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              {selectedJob ? `Applicants for ${selectedJob.title}` : 'Select a listing to review applicants'}
            </h2>
            {selectedJob && applicants.length === 0 && (
              <p className="text-xs text-slate-500">No applications received yet.</p>
            )}
            <div className="space-y-3">
              {applicants.map((app) => (
                <div key={app.id} className="p-3 rounded-lg border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/profile/${app.applicantId}`}
                      className="font-semibold text-sm text-indigo-700 hover:underline"
                    >
                      {app.applicantName}
                    </Link>
                    <select
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                      className="text-xs border border-slate-300 rounded px-2 py-1 bg-white"
                    >
                      <option value="APPLIED">APPLIED</option>
                      <option value="REVIEWING">REVIEWING</option>
                      <option value="SHORTLISTED">SHORTLISTED</option>
                      <option value="INTERVIEW">INTERVIEW</option>
                      <option value="ACCEPTED">ACCEPTED</option>
                      <option value="REJECTED">REJECTED</option>
                    </select>
                  </div>
                  <p className="text-xs text-slate-500">
                    {app.applicantEmail} {app.applicantUniversity ? `• ${app.applicantUniversity}` : ''}
                  </p>
                  {app.coverLetter && (
                    <p className="text-xs text-slate-700 bg-slate-50 p-2 rounded">{app.coverLetter}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-slate-900">Apply to {applyingJob.title}</h2>
              <button onClick={() => setApplyingJob(null)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleApply} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Resume / Portfolio Link (optional)
                </label>
                <input
                  value={resumeUrl}
                  onChange={(e) => setResumeUrl(e.target.value)}
                  placeholder="https://drive.google.com/... or GitHub"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Note / Cover Letter
                </label>
                <textarea
                  rows={4}
                  required
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Why are you excited about this role?"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setApplyingJob(null)} className="px-4 py-2 text-xs text-slate-600">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApp}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg"
                >
                  {submittingApp ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Job Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-indigo-600" /> Post Opportunity
              </h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateJob} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Company</label>
                  <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    <option value="INTERNSHIP">Internship</option>
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="San Francisco, CA" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Compensation</label>
                  <input value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} placeholder="$50/hr" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 items-center">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Deadline</label>
                  <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 mt-4">
                  <input type="checkbox" checked={remote} onChange={(e) => setRemote(e.target.checked)} />
                  Remote Friendly
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skills (comma-separated)</label>
                <input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} placeholder="Java, React, SQL" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs text-slate-600">Cancel</button>
                <button type="submit" disabled={creatingJob} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                  {creatingJob ? 'Posting...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
