import type { AlumniVerificationStatus } from './alumni';
import type { RoleType } from './auth';
import type { IdeaStatus, IdeaVisibility, StartupStage } from './idea';
import type { MentorshipRequestStatus } from './mentor';

export type MentorshipSessionStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'RESCHEDULED';

export interface AdminOverviewStats {
  totalStudents: number;
  totalAlumni: number;
  activeStudents: number;
  activeAlumni: number;
  pendingAlumniVerifications: number;
  verifiedAlumni: number;
  rejectedAlumni: number;
  totalStartupIdeas: number;
  draftIdeas: number;
  submittedIdeas: number;
  underReviewIdeas: number;
  approvedIdeas: number;
  rejectedIdeas: number;
  totalAiEvaluations: number;
  totalMentorshipRequests: number;
  pendingRequests: number;
  acceptedRequests: number;
  rejectedRequests: number;
  completedRequests: number;
  totalBookedSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  cancelledSessions: number;
}

export interface AdminUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: RoleType;
  active: boolean;
  emailVerified: boolean;
  createdAt: string;
  lastLogin?: string;

  // Student specific
  ideasCount?: number;

  // Alumni specific
  mentorId?: string;
  headline?: string;
  company?: string;
  jobTitle?: string;
  industryDomain?: string;
  yearsOfExperience?: number;
  verificationStatus?: AlumniVerificationStatus;
  verificationNotes?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  availableForMentoring?: boolean;
  maxActiveMentees?: number;
  linkedinUrl?: string;
  graduationYear?: number;
  degree?: string;
  bio?: string;
  skills?: string[];
  expertiseAreas?: string[];
}

export interface AdminStartupIdea {
  id: string;
  title: string;
  shortDescription: string;
  problemStatement: string;
  proposedSolution: string;
  targetAudience: string;
  industry: string;
  categoryName?: string;
  currentStage: StartupStage;
  status: IdeaStatus;
  visibility: IdeaVisibility;

  studentId: string;
  studentName: string;
  studentEmail: string;

  hasAiEvaluation: boolean;
  aiMarketScore?: number;
  aiInnovationScore?: number;
  aiFeasibilityScore?: number;
  aiOverallScore?: number;
  aiRiskLevel?: 'LOW' | 'MEDIUM' | 'HIGH';
  aiSummary?: string;

  createdAt: string;
  updatedAt?: string;
}

export interface AdminMentorshipRequest {
  id: string;
  ideaId: string;
  ideaTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  mentorId: string;
  mentorName: string;
  mentorEmail?: string;
  mentorHeadline?: string;
  mentorCompany?: string;
  requestedGuidance?: string;
  status: MentorshipRequestStatus;
  whyRecommended?: string;
  notes?: string;
  responseNote?: string;
  scheduledAt?: string;
  createdAt: string;
}

export interface AdminMentorshipSession {
  id: string;
  requestId: string;
  slotId?: string;
  ideaId?: string;
  ideaTitle?: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  mentorId: string;
  mentorName: string;
  mentorEmail?: string;
  mentorHeadline?: string;
  mentorCompany?: string;
  startTime: string;
  endTime: string;
  status: MentorshipSessionStatus;
  meetingLink?: string;
  cancellationReason?: string;
  createdAt: string;
}
