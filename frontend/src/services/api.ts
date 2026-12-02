import type {
  AdminStats,
  Announcement,
  ConnectionItem,
  EventItem,
  FeedPage,
  JobApplication,
  JobListing,
  MyApplicationItem,
  NotificationItem,
  Post,
  Role,
  University,
  User,
} from '../types';

const TOKEN_KEY = 'sphere_token';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers = new Headers(options.headers || {});
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}/api${path}`, { ...options, headers });
  if (res.status === 204) {
    return undefined as T;
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: Role;
    universityId?: number;
    universityName?: string;
    degree?: string;
    department?: string;
    graduationYear?: number;
    companyName?: string;
    recruiterTitle?: string;
  }) =>
    request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => request<User>('/auth/me'),

  // Users
  getUser: (id: number) => request<User>(`/users/${id}`),
  updateMyProfile: (payload: Partial<User>) =>
    request<User>('/users/me', { method: 'PUT', body: JSON.stringify(payload) }),
  searchUsers: (params: { q?: string; role?: string; universityId?: number }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.role && params.role !== 'ALL') sp.set('role', params.role);
    if (params.universityId) sp.set('universityId', String(params.universityId));
    return request<User[]>(`/users/search?${sp.toString()}`);
  },
  getUsersBatch: (ids: number[]) =>
    ids.length === 0 ? Promise.resolve([]) : request<User[]>(`/users/batch?ids=${ids.join(',')}`),

  // Universities
  listUniversities: (q?: string) =>
    request<University[]>(`/universities${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  getUniversity: (id: number) => request<University>(`/universities/${id}`),
  createUniversity: (payload: Partial<University>) =>
    request<University>('/universities', { method: 'POST', body: JSON.stringify(payload) }),
  updateUniversity: (id: number, payload: Partial<University>) =>
    request<University>(`/universities/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  getUniversityMembers: (id: number) => request<User[]>(`/universities/${id}/members`),
  getUniversityAnnouncements: (id: number) =>
    request<Announcement[]>(`/universities/${id}/announcements`),
  getRecentAnnouncements: () => request<Announcement[]>('/universities/announcements/recent'),
  createAnnouncement: (universityId: number, payload: { title: string; content: string; category: string }) =>
    request<Announcement>(`/universities/${universityId}/announcements`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyStudent: (universityId: number, userId: number) =>
    request<User>(`/universities/${universityId}/verify-student/${userId}`, { method: 'POST' }),

  // Posts & Uploads
  getFeed: (scope = 'all', page = 0, size = 5, q?: string) => {
    const sp = new URLSearchParams({ scope, page: String(page), size: String(size) });
    if (q) sp.set('q', q);
    return request<FeedPage>(`/posts/feed?${sp.toString()}`);
  },
  getUserPosts: (userId: number) => request<Post[]>(`/posts/user/${userId}`),
  getUniversityPosts: (universityId: number) => request<Post[]>(`/posts/university/${universityId}`),
  createPost: (payload: {
    content: string;
    imageUrl?: string;
    postType?: string;
    communityTag?: string;
  }) => request<Post>('/posts', { method: 'POST', body: JSON.stringify(payload) }),
  updatePost: (id: number, payload: { content: string; imageUrl?: string; postType?: string; communityTag?: string }) =>
    request<Post>(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePost: (id: number) => request<void>(`/posts/${id}`, { method: 'DELETE' }),
  toggleLike: (id: number) => request<Post>(`/posts/${id}/like`, { method: 'POST' }),
  addComment: (id: number, content: string) =>
    request<Post>(`/posts/${id}/comments`, { method: 'POST', body: JSON.stringify({ content }) }),
  uploadImage: async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await request<{ url: string }>('/uploads', { method: 'POST', body: fd });
    return res.url.startsWith('/') ? `${API_BASE}${res.url}` : res.url;
  },

  // Connections
  getConnections: () => request<ConnectionItem[]>('/connections'),
  getIncomingRequests: () => request<ConnectionItem[]>('/connections/requests/incoming'),
  getOutgoingRequests: () => request<ConnectionItem[]>('/connections/requests/outgoing'),
  sendConnectionRequest: (targetUserId: number) =>
    request<ConnectionItem>(`/connections/request/${targetUserId}`, { method: 'POST' }),
  acceptConnection: (id: number) => request<ConnectionItem>(`/connections/${id}/accept`, { method: 'POST' }),
  rejectConnection: (id: number) => request<ConnectionItem>(`/connections/${id}/reject`, { method: 'POST' }),
  removeConnection: (id: number) => request<void>(`/connections/${id}`, { method: 'DELETE' }),
  getConnectionStatus: (otherUserId: number) =>
    request<{ id?: number; status: string; direction?: string }>(`/connections/status/${otherUserId}`),

  // Jobs
  listJobs: (params: { q?: string; type?: string; remote?: boolean }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.type && params.type !== 'ALL') sp.set('type', params.type);
    if (params.remote) sp.set('remote', 'true');
    return request<JobListing[]>(`/jobs?${sp.toString()}`);
  },
  myJobListings: () => request<JobListing[]>('/jobs/my-listings'),
  createJob: (payload: Partial<JobListing>) =>
    request<JobListing>('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  deleteJob: (id: number) => request<void>(`/jobs/${id}`, { method: 'DELETE' }),
  applyJob: (id: number, payload: { resumeUrl?: string; coverLetter?: string }) =>
    request<JobApplication>(`/jobs/${id}/apply`, { method: 'POST', body: JSON.stringify(payload) }),
  myApplications: () => request<MyApplicationItem[]>('/jobs/applications/my'),
  jobApplicants: (jobId: number) => request<JobApplication[]>(`/jobs/${jobId}/applications`),
  updateApplicationStatus: (applicationId: number, status: string) =>
    request<JobApplication>(`/jobs/applications/${applicationId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Events
  listEvents: (params: { q?: string; type?: string; universityId?: number }) => {
    const sp = new URLSearchParams();
    if (params.q) sp.set('q', params.q);
    if (params.type && params.type !== 'ALL') sp.set('type', params.type);
    if (params.universityId) sp.set('universityId', String(params.universityId));
    return request<EventItem[]>(`/events?${sp.toString()}`);
  },
  createEvent: (payload: Partial<EventItem>) =>
    request<EventItem>('/events', { method: 'POST', body: JSON.stringify(payload) }),
  deleteEvent: (id: number) => request<void>(`/events/${id}`, { method: 'DELETE' }),
  toggleEventRegister: (id: number) =>
    request<{ registered: boolean; attendeeCount: number }>(`/events/${id}/register`, { method: 'POST' }),
  myEventRegistrations: () => request<EventItem[]>('/events/my-registrations'),

  // Notifications
  listNotifications: () => request<NotificationItem[]>('/notifications'),
  unreadNotificationCount: () => request<{ count: number }>('/notifications/unread-count'),
  markNotificationRead: (id: number) =>
    request<NotificationItem>(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    request<{ updated: number }>('/notifications/read-all', { method: 'PATCH' }),

  // Admin
  adminStats: () => request<AdminStats>('/admin/stats'),
  adminUsers: () => request<User[]>('/admin/users'),
  adminUpdateUser: (id: number, payload: { active?: boolean; verified?: boolean; universityVerified?: boolean; role?: Role }) =>
    request<User>(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminPendingUniversities: () => request<University[]>('/admin/universities/pending'),
  adminVerifyUniversity: (id: number) => request<University>(`/admin/universities/${id}/verify`, { method: 'POST' }),
  adminDeleteUniversity: (id: number) => request<void>(`/admin/universities/${id}`, { method: 'DELETE' }),
};
