import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../contexts/AuthContext';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import type { ApiResponse } from '../types/idea';
import type { AlumniProfile, AlumniVerificationStatus, AlumniVerificationRequest } from '../types/alumni';

const POPULAR_DOMAINS = [
  'FinTech',
  'HealthTech',
  'AI',
  'EdTech',
  'Cybersecurity',
  'SaaS',
  'CleanTech',
  'E-Commerce',
  'BioTech',
  'AgriTech',
  'DeepTech',
  'Consumer Tech',
];

const SUGGESTED_SKILLS = [
  'FinTech Regulations',
  'LLM Orchestration',
  'Cloud Architecture',
  'Unit Economics',
  'B2B SaaS',
  'HIPAA Compliance',
  'Zero Trust Security',
  'Vector Databases',
  'Financial Modeling',
  'Data Encryption',
  'Penetration Testing',
  'Python',
  'Product-Led Growth',
  'Customer Success',
];

const SUGGESTED_EXPERTISE = [
  'Go-to-Market',
  'Fundraising',
  'Product-Market Fit',
  'Technical Architecture',
  'Pricing Strategy',
  'Sales Pipeline Strategy',
  'Regulatory Approvals',
  'Enterprise Compliance',
  'MVP Scoping',
  'Early Customer Acquisition',
  'AI Cost Optimization',
  'System Scalability',
];

export const AlumniProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'profile' | 'preview' | 'admin'>('profile');

  // Form State
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [headline, setHeadline] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [industryDomain, setIndustryDomain] = useState('AI');
  const [yearsOfExperience, setYearsOfExperience] = useState<number>(3);
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState<number>(new Date().getFullYear() - 3);
  const [bio, setBio] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [availableForMentoring, setAvailableForMentoring] = useState(true);
  const [maxActiveMentees, setMaxActiveMentees] = useState<number>(3);

  // Tags
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [expertiseAreas, setExpertiseAreas] = useState<string[]>([]);
  const [newExpertiseInput, setNewExpertiseInput] = useState('');

  // UI state
  const [validationErrors, setValidationErrors] = useState<{ [key: string]: string }>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'danger'; message: string } | null>(null);

  // Admin Review Modal state
  const [adminSelectedMentor, setAdminSelectedMentor] = useState<AlumniProfile | null>(null);
  const [adminDecision, setAdminDecision] = useState<AlumniVerificationStatus>('VERIFIED');
  const [adminNotes, setAdminNotes] = useState('');

  // 1. Fetch current alumni profile
  const {
    data: profileResponse,
    isLoading: isProfileLoading,
    refetch: refetchProfile,
  } = useQuery<ApiResponse<AlumniProfile>>({
    queryKey: ['alumni-my-profile'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AlumniProfile>>('/alumni/profile/me');
      return res.data;
    },
    enabled: !!user,
  });

  const profile = profileResponse?.data;

  // 2. Fetch all profiles for Admin verification (if admin)
  const isAdmin = user?.role === 'ADMIN';
  const {
    data: adminVerificationsResponse,
    isLoading: isAdminLoading,
    refetch: refetchAdminVerifications,
  } = useQuery<ApiResponse<AlumniProfile[]>>({
    queryKey: ['admin-alumni-verifications'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AlumniProfile[]>>('/admin/alumni/verifications');
      return res.data;
    },
    enabled: isAdmin && activeTab === 'admin',
  });

  // Populate form when profile data loads
  useEffect(() => {
    if (profile) {
      setFirstName(profile.firstName || user?.firstName || '');
      setLastName(profile.lastName || user?.lastName || '');
      setHeadline(profile.headline || '');
      setCompany(profile.company || '');
      setJobTitle(profile.jobTitle || '');
      setIndustryDomain(profile.industryDomain || 'AI');
      setYearsOfExperience(profile.yearsOfExperience || 3);
      setDegree(profile.degree || '');
      setGraduationYear(profile.graduationYear || new Date().getFullYear() - 3);
      setBio(profile.bio || '');
      setLinkedinUrl(profile.linkedinUrl || '');
      setAvailableForMentoring(profile.availableForMentoring ?? true);
      setMaxActiveMentees(profile.maxActiveMentees || 3);
      setSkills(profile.skills || []);
      setExpertiseAreas(profile.expertiseAreas || []);
    } else if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
    }
  }, [profile, user]);

  // Tag helper functions
  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkillInput('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const addExpertise = (area: string) => {
    const trimmed = area.trim();
    if (trimmed && !expertiseAreas.includes(trimmed)) {
      setExpertiseAreas([...expertiseAreas, trimmed]);
      setNewExpertiseInput('');
    }
  };

  const removeExpertise = (areaToRemove: string) => {
    setExpertiseAreas(expertiseAreas.filter((a) => a !== areaToRemove));
  };

  // Validation
  const validateForm = () => {
    const errors: { [key: string]: string } = {};
    if (!firstName.trim()) errors.firstName = 'First name is required';
    if (!lastName.trim()) errors.lastName = 'Last name is required';
    if (!headline.trim()) errors.headline = 'Professional headline is required';
    if (!company.trim()) errors.company = 'Company is required';
    if (!jobTitle.trim()) errors.jobTitle = 'Job title is required';
    if (!industryDomain.trim()) errors.industryDomain = 'Industry domain is required';
    if (!bio.trim()) errors.bio = 'Professional biography is required';
    if (yearsOfExperience < 0) errors.yearsOfExperience = 'Years of experience cannot be negative';
    if (skills.length === 0) errors.skills = 'Please add at least one technical or business skill';
    if (expertiseAreas.length === 0) errors.expertiseAreas = 'Please add at least one area of expertise';
    if (linkedinUrl.trim() && !/^https?:\/\/(www\.)?linkedin\.com\/.+/i.test(linkedinUrl.trim())) {
      errors.linkedinUrl = 'Must be a valid LinkedIn URL (e.g. https://linkedin.com/in/username)';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Mutation: Save Alumni Profile
  const saveMutation = useMutation({
    mutationFn: async (payload: Partial<AlumniProfile>) => {
      // If profile exists with an ID, use PUT; otherwise POST
      const res = profile?.id
        ? await axiosInstance.put<ApiResponse<AlumniProfile>>('/alumni/profile', payload)
        : await axiosInstance.post<ApiResponse<AlumniProfile>>('/alumni/profile', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alumni-my-profile'] });
      queryClient.invalidateQueries({ queryKey: ['mentor-incoming-requests'] });
      refetchProfile();
      setFeedback({
        type: 'success',
        message: profile?.id
          ? 'Profile updated successfully!'
          : 'Alumni profile created and submitted for verification!',
      });
      setTimeout(() => setFeedback(null), 6000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'danger',
        message: err?.response?.data?.message || 'Failed to save profile. Please check your entries.',
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      setFeedback({ type: 'danger', message: 'Please correct the highlighted errors before saving.' });
      return;
    }

    const payload: Partial<AlumniProfile> = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      headline: headline.trim(),
      company: company.trim(),
      jobTitle: jobTitle.trim(),
      industryDomain: industryDomain.trim(),
      yearsOfExperience: Number(yearsOfExperience),
      degree: degree.trim() || undefined,
      graduationYear: graduationYear ? Number(graduationYear) : undefined,
      bio: bio.trim(),
      linkedinUrl: linkedinUrl.trim() || undefined,
      skills,
      expertiseAreas,
      availableForMentoring,
      maxActiveMentees: Number(maxActiveMentees),
    };

    saveMutation.mutate(payload);
  };

  // Mutation: Admin Verification
  const verifyMutation = useMutation({
    mutationFn: async ({ mentorId, request }: { mentorId: string; request: AlumniVerificationRequest }) => {
      const res = await axiosInstance.put<ApiResponse<AlumniProfile>>(`/admin/alumni/${mentorId}/verify`, request);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-alumni-verifications'] });
      queryClient.invalidateQueries({ queryKey: ['alumni-my-profile'] });
      setAdminSelectedMentor(null);
      setAdminNotes('');
      setFeedback({ type: 'success', message: 'Alumni verification decision recorded successfully.' });
      setTimeout(() => setFeedback(null), 5000);
    },
    onError: (err: any) => {
      setFeedback({
        type: 'danger',
        message: err?.response?.data?.message || 'Failed to update verification status.',
      });
    },
  });

  const currentStatus: AlumniVerificationStatus = profile?.verificationStatus || 'PENDING';

  if (isProfileLoading) {
    return (
      <div className="min-h-screen bg-[#F5F3FF] text-slate-900 pb-16">
        <Navbar />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-24 flex flex-col items-center justify-center space-y-4">
          <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading alumni profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 pb-16">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
            <Link to="/" className="hover:text-violet-700 transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/mentor/dashboard" className="hover:text-violet-700 transition-colors">
              Mentor Center
            </Link>
            <span>/</span>
            <span className="text-violet-900 font-semibold">Alumni Profile</span>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/mentor/dashboard"
              className="text-xs font-semibold text-violet-700 hover:text-violet-900 bg-violet-100/70 hover:bg-violet-100 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center space-x-1.5"
            >
              <span>🎓</span>
              <span>Mentor Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Header Banner */}
        <div className="bg-white rounded-2xl border border-violet-100/80 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold text-2xl flex items-center justify-center shadow-md shadow-violet-200">
              {firstName ? firstName.charAt(0).toUpperCase() : 'A'}
              {lastName ? lastName.charAt(0).toUpperCase() : 'M'}
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {firstName || user?.firstName} {lastName || user?.lastName}
                </h1>
                {profile?.id && (
                  <Badge
                    variant={
                      currentStatus === 'VERIFIED'
                        ? 'success'
                        : currentStatus === 'PENDING'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {currentStatus === 'VERIFIED'
                      ? '✓ Verified Mentor'
                      : currentStatus === 'PENDING'
                      ? '⏳ Pending Verification'
                      : '✕ Verification Rejected'}
                  </Badge>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 font-medium">
                {headline || 'Alumni Founder & Startup Incubator Mentor'}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-2">
                <span>📧 {user?.email}</span>
                {company && <span>🏢 {company}</span>}
                {jobTitle && <span>💼 {jobTitle}</span>}
                {degree && <span>🎓 {degree} {graduationYear ? `('${graduationYear % 100})` : ''}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 self-start sm:self-center">
            {profile?.linkedinUrl && (
              <a
                href={profile.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-700 hover:text-slate-900 flex items-center space-x-1.5 transition-all shadow-sm"
              >
                <span>LinkedIn</span>
                <span className="text-[10px]">↗</span>
              </a>
            )}
            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">
                Mentoring Status
              </span>
              <span
                className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                  availableForMentoring ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${availableForMentoring ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                {availableForMentoring ? 'Accepting Mentees' : 'Unavailable'}
              </span>
            </div>
          </div>
        </div>

        {/* Verification Status Notification Box */}
        {profile?.id && currentStatus === 'PENDING' && (
          <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-4.5 text-amber-900 flex items-start space-x-3.5 shadow-sm">
            <span className="text-xl">⏳</span>
            <div className="text-xs space-y-1">
              <p className="font-semibold text-amber-950">
                Alumni Profile Submitted — Pending College Administrator Verification
              </p>
              <p className="text-amber-800 leading-relaxed">
                Thank you for submitting your alumni mentor profile! To protect student incubation quality, new alumni
                profiles require verification by an authorized college administrator. Once verified, you will
                automatically become visible in AI-matched mentor recommendations and can schedule sessions.
              </p>
              {profile.verificationNotes && (
                <p className="text-amber-900 font-medium pt-1">
                  Administrator Notes: {profile.verificationNotes}
                </p>
              )}
            </div>
          </div>
        )}

        {profile?.id && currentStatus === 'VERIFIED' && (
          <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-xl p-4.5 text-emerald-900 flex items-start space-x-3.5 shadow-sm">
            <span className="text-xl">✓</span>
            <div className="text-xs space-y-1">
              <p className="font-semibold text-emerald-950">
                Verified Alumni Mentor Status Active
              </p>
              <p className="text-emerald-800 leading-relaxed">
                Your profile has been verified by college incubation administration. You are actively featured in
                AI-driven mentor recommendations based on your {industryDomain} domain expertise and specialized skills.
                {profile.verifiedBy && (
                  <span className="block mt-1 text-[11px] text-emerald-700">
                    Verified by: {profile.verifiedBy} {profile.verifiedAt ? `on ${new Date(profile.verifiedAt).toLocaleDateString()}` : ''}
                  </span>
                )}
              </p>
            </div>
          </div>
        )}

        {profile?.id && currentStatus === 'REJECTED' && (
          <div className="bg-rose-50/90 border border-rose-200/90 rounded-xl p-4.5 text-rose-900 flex items-start space-x-3.5 shadow-sm">
            <span className="text-xl">⚠️</span>
            <div className="text-xs space-y-1">
              <p className="font-semibold text-rose-950">
                Alumni Profile Review — Update Required
              </p>
              <p className="text-rose-800 leading-relaxed">
                The administrator requested revisions to your profile before verification.
                {profile.verificationNotes && (
                  <span className="block font-medium text-rose-950 mt-1">
                    Administrator Review Notes: "{profile.verificationNotes}"
                  </span>
                )}
              </p>
              <p className="text-rose-700 text-[11px] pt-1">
                Please update your profile information below and click "Save Profile" to resubmit for re-evaluation.
              </p>
            </div>
          </div>
        )}

        {/* Global Feedback message */}
        {feedback && (
          <Alert variant={feedback.type}>
            {feedback.message}
          </Alert>
        )}

        {/* Tabs Bar */}
        <div className="flex items-center space-x-2 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'profile'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            ✏️ Edit Profile & Settings
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'preview'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            👁️ Public Mentor Preview
          </button>
          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 ${
                activeTab === 'admin'
                  ? 'border-violet-600 text-violet-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              🛡️ Admin Verification Desk
            </button>
          )}
        </div>

        {/* TAB 1: Profile Editing Form */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Card 1: Identity & Professional Headline */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  1. Identity & Professional Headline
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your core identity and headline shown to student founders seeking mentorship.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  placeholder="e.g. Sarah"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  error={validationErrors.firstName}
                  required
                />
                <Input
                  label="Last Name"
                  placeholder="e.g. Chen"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  error={validationErrors.lastName}
                  required
                />
              </div>

              <div>
                <Input
                  label="Professional Headline"
                  placeholder="e.g. Co-founder at PayFlow (Acquired), Former VP Product at Stripe"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  error={validationErrors.headline}
                  required
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  A concise 1-sentence summary of your startup founder or executive leadership credentials.
                </span>
              </div>
            </Card>

            {/* Card 2: Company, Role & Domain */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  2. Current Company, Role & Industry Domain
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Helps the AI matching algorithm pair you with student ideas in your vertical.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Current Organization / Company"
                  placeholder="e.g. PayFlow / Stripe Alumni"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  error={validationErrors.company}
                  required
                />
                <Input
                  label="Current Job Title / Position"
                  placeholder="e.g. VP Product & Co-Founder"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  error={validationErrors.jobTitle}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 tracking-wide">
                    Industry / Vertical Domain <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={industryDomain}
                    onChange={(e) => setIndustryDomain(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm transition-all shadow-sm"
                  >
                    {POPULAR_DOMAINS.map((domain) => (
                      <option key={domain} value={domain}>
                        {domain}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Years of Experience"
                  type="number"
                  min={0}
                  max={50}
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(Number(e.target.value))}
                  error={validationErrors.yearsOfExperience}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="College Degree / Major"
                  placeholder="e.g. B.Tech Computer Science, MBA"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                />
                <Input
                  label="Graduation Year"
                  type="number"
                  min={1970}
                  max={2030}
                  placeholder="e.g. 2018"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                />
              </div>

              <Input
                label="LinkedIn Profile URL"
                placeholder="https://linkedin.com/in/username"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                error={validationErrors.linkedinUrl}
              />
            </Card>

            {/* Card 3: Biography */}
            <Card className="p-6 sm:p-8 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  3. Professional Biography
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Describe your journey, scaling experience, regulatory familiarity, and mentorship style.
                </p>
              </div>

              <div className="space-y-1">
                <textarea
                  rows={4}
                  placeholder="Alumni founder who scaled payment orchestration systems across 12 countries. Specialized in regulatory banking compliance, B2B SaaS billing models, and financial unit economics..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm transition-all shadow-sm ${
                    validationErrors.bio ? 'border-red-500' : ''
                  }`}
                />
                {validationErrors.bio && (
                  <span className="text-xs text-red-500 block">{validationErrors.bio}</span>
                )}
                <span className="text-[11px] text-slate-400 block text-right">
                  {bio.length} characters
                </span>
              </div>
            </Card>

            {/* Card 4: Technical & Business Skills */}
            <Card className="p-6 sm:p-8 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  4. Technical & Business Skills
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Matched directly against AI-identified capability gaps in student startup ideas.
                </p>
              </div>

              {/* Tag Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a skill and click Add (e.g., PCI-DSS, LLMs, Unit Economics)"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill(newSkillInput);
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm shadow-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => addSkill(newSkillInput)}
                >
                  + Add
                </Button>
              </div>

              {/* Selected Skills Chips */}
              <div className="flex flex-wrap gap-1.5 min-h-[38px] p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                {skills.length === 0 ? (
                  <span className="text-xs text-slate-400 italic">No skills added yet. Select suggestions below or type your own.</span>
                ) : (
                  skills.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-violet-100 text-violet-800 border border-violet-200"
                    >
                      <span>{s}</span>
                      <button
                        type="button"
                        onClick={() => removeSkill(s)}
                        className="text-violet-500 hover:text-violet-900 ml-1 text-sm leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
              {validationErrors.skills && (
                <span className="text-xs text-red-500 block">{validationErrors.skills}</span>
              )}

              {/* Suggested Skills */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wide">
                  Quick Add Recommended Skills:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => addSkill(suggested)}
                      className="text-xs px-2.5 py-1 rounded-md bg-white hover:bg-violet-50 text-slate-600 hover:text-violet-700 border border-slate-200 hover:border-violet-300 transition-colors"
                    >
                      + {suggested}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Card 5: Areas of Expertise */}
            <Card className="p-6 sm:p-8 space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  5. Mentorship Expertise Areas
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Guidance topics where you offer strategic mentorship (e.g. Go-to-Market, Fundraising, PMF).
                </p>
              </div>

              {/* Tag Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type an expertise area and click Add"
                  value={newExpertiseInput}
                  onChange={(e) => setNewExpertiseInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addExpertise(newExpertiseInput);
                    }
                  }}
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm shadow-sm"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => addExpertise(newExpertiseInput)}
                >
                  + Add
                </Button>
              </div>

              {/* Selected Expertise Chips */}
              <div className="flex flex-wrap gap-1.5 min-h-[38px] p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                {expertiseAreas.length === 0 ? (
                  <span className="text-xs text-slate-400 italic">No expertise areas selected yet.</span>
                ) : (
                  expertiseAreas.map((area) => (
                    <span
                      key={area}
                      className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200"
                    >
                      <span>{area}</span>
                      <button
                        type="button"
                        onClick={() => removeExpertise(area)}
                        className="text-indigo-500 hover:text-indigo-900 ml-1 text-sm leading-none"
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
              {validationErrors.expertiseAreas && (
                <span className="text-xs text-red-500 block">{validationErrors.expertiseAreas}</span>
              )}

              {/* Suggested Expertise */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-semibold uppercase text-slate-400 block tracking-wide">
                  Quick Add Common Expertise Areas:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED_EXPERTISE.filter((e) => !expertiseAreas.includes(e)).map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => addExpertise(suggested)}
                      className="text-xs px-2.5 py-1 rounded-md bg-white hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 transition-colors"
                    >
                      + {suggested}
                    </button>
                  ))}
                </div>
              </div>
            </Card>

            {/* Card 6: Mentorship Preferences */}
            <Card className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-slate-900 tracking-tight">
                  6. Mentoring Availability & Limits
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Control your availability status and mentee capacity.
                </p>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200/90 bg-white">
                <div>
                  <span className="text-sm font-semibold text-slate-900 block">
                    Available for Mentorship Sessions
                  </span>
                  <span className="text-xs text-slate-500 block mt-0.5">
                    When active, students can request sessions with you once verified.
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={availableForMentoring}
                    onChange={(e) => setAvailableForMentoring(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              <div className="max-w-xs">
                <Input
                  label="Maximum Concurrent Mentees"
                  type="number"
                  min={1}
                  max={20}
                  value={maxActiveMentees}
                  onChange={(e) => setMaxActiveMentees(Number(e.target.value))}
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Recommended: 2 - 5 active student startup founders.
                </span>
              </div>
            </Card>

            {/* Submit Action Bar */}
            <div className="flex items-center justify-end space-x-4 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/mentor/dashboard')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={saveMutation.isPending}
                className="px-6"
              >
                {profile?.id ? 'Save & Update Profile' : 'Submit Profile for Verification'}
              </Button>
            </div>
          </form>
        )}

        {/* TAB 2: Live Public Preview */}
        {activeTab === 'preview' && (
          <div className="space-y-6">
            <div className="bg-violet-50/70 border border-violet-200 rounded-xl p-4 text-xs text-violet-900">
              💡 <strong>Student View Preview:</strong> This is how your mentor card appears to student founders
              exploring alumni advisory match recommendations.
            </div>

            <Card className="p-6 sm:p-8 space-y-6 border-violet-200 hover:shadow-md transition-all">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start space-x-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center shadow-md">
                    {firstName ? firstName.charAt(0).toUpperCase() : 'A'}
                    {lastName ? lastName.charAt(0).toUpperCase() : 'M'}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-bold text-slate-900">
                        {firstName || 'Alumni'} {lastName || 'Mentor'}
                      </h3>
                      <Badge variant="success">95% Match Fit</Badge>
                      {currentStatus === 'VERIFIED' && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          ✓ Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-violet-700 mt-0.5">
                      {headline || 'Startup Advisor & Founder'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {jobTitle || 'Executive'} &bull; {company || 'Company'} &bull; {yearsOfExperience} yrs exp
                      {degree ? ` &bull; ${degree}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end gap-2">
                  <Badge variant="secondary">{industryDomain}</Badge>
                  {linkedinUrl && (
                    <a
                      href={linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-violet-600 hover:underline font-medium"
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50/70 p-4 rounded-xl border border-slate-100">
                {bio || 'No biography written yet.'}
              </p>

              {/* Skills */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Core Skills & Domain Competencies:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {skills.length === 0 ? (
                    <span className="text-xs text-slate-400">None specified</span>
                  ) : (
                    skills.map((s) => (
                      <span
                        key={s}
                        className="text-xs px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 border border-violet-100 font-medium"
                      >
                        {s}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Expertise Areas */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Advisory Expertise Areas:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {expertiseAreas.length === 0 ? (
                    <span className="text-xs text-slate-400">None specified</span>
                  ) : (
                    expertiseAreas.map((area) => (
                      <span
                        key={area}
                        className="text-xs px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium"
                      >
                        {area}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Availability:{' '}
                  <strong className={availableForMentoring ? 'text-emerald-600' : 'text-slate-400'}>
                    {availableForMentoring ? 'Taking New Mentees' : 'Currently Unavailable'}
                  </strong>
                </span>
                <Button variant="secondary" size="sm" disabled>
                  Request Mentorship (Preview)
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: Admin Verification Review Desk (Only for ADMIN users) */}
        {isAdmin && activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 space-y-2 shadow-md">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold">Authorized College Administrator Desk</h2>
                  <p className="text-xs text-slate-300">
                    Review and verify incoming alumni mentor applicants to authorize them for student incubation recommendations.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => refetchAdminVerifications()}
                  loading={isAdminLoading}
                >
                  🔄 Refresh List
                </Button>
              </div>
            </div>

            {/* List of Alumni Profiles */}
            <div className="space-y-4">
              {adminVerificationsResponse?.data && adminVerificationsResponse.data.length > 0 ? (
                adminVerificationsResponse.data.map((m) => (
                  <Card key={m.id} className="p-6 space-y-4 hover:border-violet-300 transition-all">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center space-x-3.5">
                        <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-800 font-bold flex items-center justify-center text-lg">
                          {m.firstName?.charAt(0)}
                          {m.lastName?.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              {m.firstName} {m.lastName}
                            </h3>
                            <Badge
                              variant={
                                m.verificationStatus === 'VERIFIED'
                                  ? 'success'
                                  : m.verificationStatus === 'PENDING'
                                  ? 'warning'
                                  : 'danger'
                              }
                            >
                              {m.verificationStatus}
                            </Badge>
                          </div>
                          <p className="text-xs text-slate-500 font-medium">
                            {m.headline || 'Alumni Mentor'}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {m.company} &bull; {m.jobTitle} &bull; {m.industryDomain}
                            {m.degree ? ` &bull; ${m.degree}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAdminSelectedMentor(m);
                            setAdminDecision('VERIFIED');
                            setAdminNotes('');
                          }}
                        >
                          Review & Verify
                        </Button>
                      </div>
                    </div>

                    <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                      <strong>Bio:</strong> {m.bio}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {m.skills?.map((sk) => (
                        <span key={sk} className="text-[11px] px-2 py-0.5 rounded bg-violet-50 text-violet-700">
                          {sk}
                        </span>
                      ))}
                    </div>

                    {m.verificationNotes && (
                      <div className="text-xs text-slate-500 italic pt-1">
                        <strong>Previous Notes:</strong> {m.verificationNotes}
                        {m.verifiedBy && ` (by ${m.verifiedBy})`}
                      </div>
                    )}
                  </Card>
                ))
              ) : (
                <Card className="p-8 text-center text-slate-500 text-sm">
                  No alumni profiles registered yet.
                </Card>
              )}
            </div>

            {/* Admin Decision Modal */}
            {adminSelectedMentor && (
              <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                <Card className="max-w-lg w-full p-6 space-y-4 shadow-2xl bg-white">
                  <div className="flex items-center justify-between border-b pb-3">
                    <h3 className="text-base font-bold text-slate-900">
                      Verification Decision: {adminSelectedMentor.firstName} {adminSelectedMentor.lastName}
                    </h3>
                    <button
                      onClick={() => setAdminSelectedMentor(null)}
                      className="text-slate-400 hover:text-slate-600 text-sm font-bold"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <strong>Company:</strong> {adminSelectedMentor.company} ({adminSelectedMentor.jobTitle})
                    </p>
                    <p>
                      <strong>Domain:</strong> {adminSelectedMentor.industryDomain} &bull; {adminSelectedMentor.yearsOfExperience} years experience
                    </p>
                    {adminSelectedMentor.degree && (
                      <p>
                        <strong>Education:</strong> {adminSelectedMentor.degree} ({adminSelectedMentor.graduationYear})
                      </p>
                    )}
                  </div>

                  {/* Radio Choice: VERIFIED or REJECTED */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">Action</label>
                    <div className="grid grid-cols-2 gap-3">
                      <label
                        className={`p-3 rounded-lg border text-center cursor-pointer text-xs font-bold transition-all ${
                          adminDecision === 'VERIFIED'
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="adminDecision"
                          checked={adminDecision === 'VERIFIED'}
                          onChange={() => setAdminDecision('VERIFIED')}
                          className="sr-only"
                        />
                        ✓ Approve / Verify
                      </label>

                      <label
                        className={`p-3 rounded-lg border text-center cursor-pointer text-xs font-bold transition-all ${
                          adminDecision === 'REJECTED'
                            ? 'bg-rose-50 border-rose-400 text-rose-800'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="adminDecision"
                          checked={adminDecision === 'REJECTED'}
                          onChange={() => setAdminDecision('REJECTED')}
                          className="sr-only"
                        />
                        ✕ Reject / Changes Needed
                      </label>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      Review Notes & Feedback
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Add validation feedback or reason..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-violet-500 outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setAdminSelectedMentor(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      loading={verifyMutation.isPending}
                      onClick={() => {
                        if (adminSelectedMentor?.id) {
                          verifyMutation.mutate({
                            mentorId: adminSelectedMentor.id,
                            request: {
                              status: adminDecision,
                              notes: adminNotes.trim() || undefined,
                            },
                          });
                        }
                      }}
                    >
                      Confirm Decision
                    </Button>
                  </div>
                </Card>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AlumniProfilePage;
