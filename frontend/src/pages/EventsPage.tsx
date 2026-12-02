import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Globe, Loader2, MapPin, Plus, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import type { EventItem } from '../types';

export function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState('HACKATHON');
  const [location, setLocation] = useState('');
  const [online, setOnline] = useState(false);
  const [meetingLink, setMeetingLink] = useState('');
  const [startTime, setStartTime] = useState('');
  const [maxAttendees, setMaxAttendees] = useState('150');
  const [creating, setCreating] = useState(false);

  const load = (t = typeFilter) => {
    setLoading(true);
    api.listEvents({ type: t })
      .then(setEvents)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(typeFilter);
  }, [typeFilter]);

  const handleToggleRegister = async (eventId: number) => {
    const res = await api.toggleEventRegister(eventId);
    setEvents((prev) =>
      prev.map((e) =>
        e.id === eventId
          ? { ...e, registeredByMe: res.registered, attendeeCount: res.attendeeCount }
          : e
      )
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const created = await api.createEvent({
        title,
        description,
        eventType,
        location,
        online,
        meetingLink,
        startTime,
        maxAttendees: maxAttendees ? Number(maxAttendees) : undefined,
      });
      setEvents((prev) => [created, ...prev]);
      setShowCreate(false);
      setTitle('');
      setDescription('');
    } finally {
      setCreating(false);
    }
  };

  const canCreate =
    user && ['UNIVERSITY_ADMIN', 'RECRUITER', 'PLATFORM_ADMIN', 'ALUMNI'].includes(user.role);
  const canRegister = user && (user.role === 'STUDENT' || user.role === 'ALUMNI');

  const handleDelete = async (eventId: number) => {
    await api.deleteEvent(eventId);
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Campus Events & Hackathons</h1>
          <p className="text-sm text-slate-600">
            Workshops, hackathons, career fairs, and seminars across universities.
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 self-start"
          >
            <Plus className="h-4 w-4" /> Host Event
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'HACKATHON', 'WORKSHOP', 'SEMINAR', 'CAREER_FAIR'].map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              typeFilter === t
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="p-10 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          No events found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => (
            <div
              key={ev.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {ev.eventType.replace('_', ' ')}
                  </span>
                  {ev.online && (
                    <span className="text-[11px] font-medium text-indigo-600 inline-flex items-center gap-1">
                      <Globe className="h-3 w-3" /> Online
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-slate-900 mt-2.5">{ev.title}</h2>
                {ev.universityName && (
                  <p className="text-xs font-medium text-indigo-700 mt-0.5">{ev.universityName}</p>
                )}

                <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed">
                  {ev.description}
                </p>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  {ev.startTime && (
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      <span>{ev.startTime}</span>
                    </div>
                  )}
                  {ev.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{ev.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {ev.attendeeCount} registered
                      {ev.maxAttendees ? ` / ${ev.maxAttendees} spots` : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">By {ev.organizerName}</span>
                <div className="flex items-center gap-2">
                  {user && (user.id === ev.organizerId || user.role === 'PLATFORM_ADMIN') && (
                    <button
                      onClick={() => handleDelete(ev.id)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  )}
                  {canRegister ? (
                    <button
                      onClick={() => handleToggleRegister(ev.id)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                        ev.registeredByMe
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {ev.registeredByMe ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Registered
                        </>
                      ) : (
                        'Register'
                      )}
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400">
                      Student / Alumni RSVP
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Host an Event</h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white">
                    <option value="HACKATHON">Hackathon</option>
                    <option value="WORKSHOP">Workshop</option>
                    <option value="SEMINAR">Seminar</option>
                    <option value="CAREER_FAIR">Career Fair</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date & Time</label>
                  <input value={startTime} onChange={(e) => setStartTime(e.target.value)} placeholder="2026-04-12 10:00 AM" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
                  <input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Campus Hall or Zoom" className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Capacity</label>
                  <input type="number" value={maxAttendees} onChange={(e) => setMaxAttendees(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} />
                Online / Virtual Event
              </label>
              {online && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Meeting Link</label>
                  <input value={meetingLink} onChange={(e) => setMeetingLink(e.target.value)} placeholder="https://zoom.us/..." className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs text-slate-600">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg">
                  {creating ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
