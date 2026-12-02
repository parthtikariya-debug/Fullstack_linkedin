export type Role = 'STUDENT' | 'ALUMNI' | 'UNIVERSITY_ADMIN' | 'RECRUITER' | 'PLATFORM_ADMIN';

export interface ProjectItem {
  title: string;
  description: string;
  link: string;
  techStack: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  duration: string;
  description: string;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: Role;
  headline?: string;
  bio?: string;
  profilePictureUrl?: string;
  universityId?: number;
  universityName?: string;
  universityVerified: boolean;
  degree?: string;
  department?: string;
  graduationYear?: number;
  companyName?: string;
  recruiterTitle?: string;
  skills: string[];
  achievements: string[];
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  active: boolean;
  verified: boolean;
  createdAt: string;
}

export interface University {
  id: number;
  name: string;
  shortName?: string;
  domain?: string;
  location?: string;
  website?: string;
  description?: string;
  logoUrl?: string;
  bannerUrl?: string;
  verified: boolean;
  verifiedAt?: string;
  adminUserId?: number;
  departments: string[];
  communities: string[];
  memberCount: number;
  createdAt: string;
}

export interface Announcement {
  id: number;
  universityId: number;
  universityName: string;
  authorId: number;
  authorName: string;
  title: string;
  content: string;
  category: string;
  createdAt: string;
}

export interface PostComment {
  id: number;
  postId: number;
  authorId: number;
  authorName: string;
  authorRole?: string;
  content: string;
  createdAt: string;
}

export interface Post {
  id: number;
  authorId: number;
  authorName: string;
  authorRole?: string;
  authorHeadline?: string;
  authorAvatar?: string;
  universityId?: number;
  universityName?: string;
  communityTag?: string;
  content: string;
  imageUrl?: string;
  postType: string;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  comments: PostComment[];
  createdAt: string;
  updatedAt: string;
}

export interface FeedPage {
  content: Post[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface JobListing {
  id: number;
  recruiterId: number;
  recruiterName?: string;
  companyName: string;
  title: string;
  description: string;
  jobType: string;
  location?: string;
  remote: boolean;
  salaryRange?: string;
  skillsRequired: string[];
  universityId?: number;
  universityName?: string;
  deadline?: string;
  active: boolean;
  applicantCount: number;
  appliedByMe: boolean;
  myApplicationStatus?: string;
  createdAt: string;
}

export interface JobApplication {
  id: number;
  jobId: number;
  applicantId: number;
  applicantName: string;
  applicantEmail?: string;
  applicantUniversity?: string;
  resumeUrl?: string;
  coverLetter?: string;
  status: string;
  appliedAt: string;
  updatedAt: string;
}

export interface MyApplicationItem {
  application: JobApplication;
  job: JobListing | null;
}

export interface EventItem {
  id: number;
  title: string;
  description: string;
  eventType: string;
  organizerId: number;
  organizerName?: string;
  universityId?: number;
  universityName?: string;
  location?: string;
  online: boolean;
  meetingLink?: string;
  startTime?: string;
  endTime?: string;
  maxAttendees?: number;
  imageUrl?: string;
  attendeeCount: number;
  registeredByMe: boolean;
  createdAt: string;
}

export interface ConnectionItem {
  id: number;
  requesterId: number;
  receiverId: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
}

export interface FeedPage {
  content: Post[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface NotificationItem {
  id: number;
  userId: number;
  actorId?: number;
  actorName?: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalStudents: number;
  totalAlumni: number;
  totalRecruiters: number;
  totalUniversities: number;
  verifiedUniversities: number;
  pendingUniversities: number;
}
