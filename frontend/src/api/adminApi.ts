import axiosInstance from './axiosInstance';
import type { ApiResponse, PaginatedResponse } from '../types/idea';
import type {
  AdminOverviewStats,
  AdminUser,
  AdminStartupIdea,
  AdminMentorshipRequest,
  AdminMentorshipSession,
} from '../types/admin';
import type { AlumniProfile, AlumniVerificationRequest, AlumniVerificationStatus } from '../types/alumni';
import type { RoleType } from '../types/auth';
import type { IdeaStatus } from '../types/idea';
import type { MentorshipRequestStatus } from '../types/mentor';
import type { MentorshipSessionStatus } from '../types/admin';

export const adminApi = {
  // 1. Overview Telemetry
  getOverview: async (): Promise<ApiResponse<AdminOverviewStats>> => {
    const res = await axiosInstance.get<ApiResponse<AdminOverviewStats>>('/admin/overview');
    return res.data;
  },

  // 2. User Directory & Status
  getUsers: async (params: {
    role?: RoleType;
    search?: string;
    active?: boolean;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: string;
  }): Promise<ApiResponse<PaginatedResponse<AdminUser>>> => {
    const res = await axiosInstance.get<ApiResponse<PaginatedResponse<AdminUser>>>('/admin/users', { params });
    return res.data;
  },

  updateUserStatus: async (userId: string, active: boolean): Promise<ApiResponse<AdminUser>> => {
    const res = await axiosInstance.patch<ApiResponse<AdminUser>>(`/admin/users/${userId}/status`, { active });
    return res.data;
  },

  // 3. Alumni Verifications
  getAlumniVerifications: async (status?: AlumniVerificationStatus): Promise<ApiResponse<AlumniProfile[]>> => {
    const res = await axiosInstance.get<ApiResponse<AlumniProfile[]>>('/admin/alumni/verifications', {
      params: status ? { status } : {},
    });
    return res.data;
  },

  getAlumniProfileById: async (mentorId: string): Promise<ApiResponse<AlumniProfile>> => {
    const res = await axiosInstance.get<ApiResponse<AlumniProfile>>(`/admin/alumni/${mentorId}`);
    return res.data;
  },

  verifyAlumni: async (mentorId: string, data: AlumniVerificationRequest): Promise<ApiResponse<AlumniProfile>> => {
    const res = await axiosInstance.put<ApiResponse<AlumniProfile>>(`/admin/alumni/${mentorId}/verify`, data);
    return res.data;
  },

  // 4. Monitoring: Startup Ideas
  getStartupIdeas: async (params: {
    status?: IdeaStatus;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: string;
  }): Promise<ApiResponse<PaginatedResponse<AdminStartupIdea>>> => {
    const res = await axiosInstance.get<ApiResponse<PaginatedResponse<AdminStartupIdea>>>('/admin/ideas', { params });
    return res.data;
  },

  // 5. Monitoring: Mentorship Requests
  getMentorshipRequests: async (params: {
    status?: MentorshipRequestStatus;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: string;
  }): Promise<ApiResponse<PaginatedResponse<AdminMentorshipRequest>>> => {
    const res = await axiosInstance.get<ApiResponse<PaginatedResponse<AdminMentorshipRequest>>>('/admin/mentorship-requests', { params });
    return res.data;
  },

  // 6. Monitoring: Booked Sessions
  getMentorshipSessions: async (params: {
    status?: MentorshipSessionStatus;
    search?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: string;
  }): Promise<ApiResponse<PaginatedResponse<AdminMentorshipSession>>> => {
    const res = await axiosInstance.get<ApiResponse<PaginatedResponse<AdminMentorshipSession>>>('/admin/sessions', { params });
    return res.data;
  },
};

export default adminApi;
