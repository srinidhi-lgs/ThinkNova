export type MentorshipRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED';
export type MentorshipSessionStatus = 'CONFIRMED' | 'CANCELLED' | 'COMPLETED' | 'RESCHEDULED';

export interface MentorRecommendation {
  mentorId: string;
  userId?: string;
  fullName: string;
  email: string;
  headline: string;
  company: string;
  jobTitle?: string;
  degree?: string;
  graduationYear?: number;
  verificationStatus?: string;
  industryDomain: string;
  yearsOfExperience: number;
  bio: string;
  skills: string[];
  expertiseAreas: string[];
  availableForMentoring: boolean;
  linkedinUrl?: string;
  matchScore: number;
  matchReasons: string[];
  requestedGuidanceAlignment?: string;
}

export interface MentorshipRequest {
  id: string;
  ideaId: string;
  ideaTitle: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  mentorHeadline: string;
  mentorCompany: string;
  requestedGuidance: string;
  status: MentorshipRequestStatus;
  scheduledAt?: string;
  notes?: string;
  whyRecommended?: string;
  responseNote?: string;
  createdAt: string;
}

export interface MentorshipRequestCreate {
  mentorId: string;
  requestedGuidance: string;
  scheduledAt?: string;
  notes?: string;
  whyRecommended?: string;
}

export interface MentorIncomingRequest {
  requestId: string;
  status: MentorshipRequestStatus;
  requestedAt: string;
  scheduledAt?: string;
  requestedGuidance: string;
  notes?: string;
  whyRecommended?: string;
  responseNote?: string;

  // Student details
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhoneNumber?: string;
  studentProfileImage?: string;

  // Startup Idea details
  ideaId: string;
  ideaTitle: string;
  ideaShortDescription: string;
  ideaIndustry: string;
  ideaCategory: string;
  currentStage: string;

  // AI Evaluation Snapshot
  marketDemandScore?: number;
  innovationScore?: number;
  feasibilityScore?: number;
  riskLevel?: string;
  aiSummary?: string;
  aiRecommendations?: string[];
  capabilityGaps?: string[];
}

export interface MentorAvailabilitySlot {
  id: string;
  mentorId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  createdAt: string;
}

export interface CreateAvailabilitySlot {
  startTime: string;
  endTime: string;
}

export interface BookSessionPayload {
  slotId: string;
  notes?: string;
}

export interface MentorshipSession {
  id: string;
  requestId: string;
  slotId?: string;
  ideaId?: string;
  ideaTitle: string;
  ideaCategory: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  mentorId: string;
  mentorName: string;
  mentorHeadline: string;
  mentorCompany: string;
  startTime: string;
  endTime: string;
  status: MentorshipSessionStatus;
  meetingLink?: string;
  cancellationReason?: string;
  createdAt: string;
}
