export type AlumniVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface AlumniProfile {
  id?: string;
  userId?: string;
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  headline: string;
  company: string;
  jobTitle: string;
  industryDomain: string;
  yearsOfExperience: number;
  bio: string;
  skills: string[];
  expertiseAreas: string[];
  availableForMentoring: boolean;
  maxActiveMentees: number;
  linkedinUrl?: string;
  degree?: string;
  graduationYear?: number;
  verificationStatus?: AlumniVerificationStatus;
  verificationNotes?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AlumniVerificationRequest {
  status: AlumniVerificationStatus;
  notes?: string;
}
