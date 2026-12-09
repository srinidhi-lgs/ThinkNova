export type RoleType = 'ADMIN' | 'STUDENT' | 'ALUMNI';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  role: RoleType;
  profileImage?: string;
  isActive: boolean;
  emailVerified: boolean;
  lastLogin?: string;
}

export interface TokenResponse {
  tokenType: string;
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}
