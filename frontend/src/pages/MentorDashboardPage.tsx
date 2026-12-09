import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import type { ApiResponse } from '../types/idea';
import type {
  MentorIncomingRequest,
  MentorAvailabilitySlot,
  MentorshipSession,
  CreateAvailabilitySlot,
  MentorshipRequestStatus
} from '../types/mentor';
import type { AlumniProfile } from '../types/alumni';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../contexts/AuthContext';

/**
 * MentorDashboardPage: Dedicated panel for alumni mentors to:
 * 1. View incoming student mentorship requests with student profiles and AI idea evaluation snapshots.
 * 2. Accept or decline pending requests with response notes.
 * 3. Publish and manage availability time slots for session booking.
 * 4. View confirmed scheduled sessions and meeting links.
 */
export const MentorDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  // Tab navigation: 'requests' | 'availability' | 'sessions'
  const [activeTab, setActiveTab] = useState<'requests' | 'availability' | 'sessions'>('requests');
  const [statusFilter, setStatusFilter] = useState<'ALL' | MentorshipRequestStatus>('ALL');

  // Decision Modal State
  const [decisionModalRequest, setDecisionModalRequest] = useState<MentorIncomingRequest | null>(null);
  const [decisionType, setDecisionType] = useState<'ACCEPTED' | 'REJECTED'>('ACCEPTED');
  const [responseNote, setResponseNote] = useState('');

  // Availability Slot Creation Form State
  const [slotStartTime, setSlotStartTime] = useState('');
  const [slotEndTime, setSlotEndTime] = useState('');
  const [availabilitySuccessMsg, setAvailabilitySuccessMsg] = useState<string | null>(null);

  // Session Cancellation Modal State
  const [cancelSessionTarget, setCancelSessionTarget] = useState<MentorshipSession | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Global feedback message
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // 1. Fetch Incoming Mentorship Requests for this mentor
  const {
    data: requestsData,
    isLoading: requestsLoading,
    error: requestsError,
  } = useQuery<ApiResponse<MentorIncomingRequest[]>>({
    queryKey: ['mentor-incoming-requests'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorIncomingRequest[]>>('/mentors/requests/incoming');
      return res.data;
    },
  });

  // 2. Fetch Published Availability Slots
  const {
    data: availabilityData,
    isLoading: availabilityLoading,
  } = useQuery<ApiResponse<MentorAvailabilitySlot[]>>({
    queryKey: ['mentor-availability-slots'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorAvailabilitySlot[]>>('/mentors/availability/my');
      return res.data;
    },
    enabled: activeTab === 'availability',
  });

  // 3. Fetch Mentorship Sessions
  const {
    data: sessionsData,
    isLoading: sessionsLoading,
  } = useQuery<ApiResponse<MentorshipSession[]>>({
    queryKey: ['mentor-sessions'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorshipSession[]>>('/mentors/sessions/my');
      return res.data;
    },
    enabled: activeTab === 'sessions',
  });

  // 4. Fetch Alumni Profile & Verification Status
  const { data: profileData } = useQuery<ApiResponse<AlumniProfile>>({
    queryKey: ['alumni-my-profile'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<AlumniProfile>>('/alumni/profile/me');
      return res.data;
    },
  });
  const alumniProfile = profileData?.data;

  // Mutation: Mentor Decision (Accept or Reject)
  const decisionMutation = useMutation({
    mutationFn: async ({ requestId, status, note }: { requestId: string; status: 'ACCEPTED' | 'REJECTED'; note: string }) => {
      const res = await axiosInstance.put(`/mentors/requests/${requestId}/respond`, {
        status,
        responseNote: note.trim() || undefined,
      });
      return res.data;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['mentor-incoming-requests'] });
      setDecisionModalRequest(null);
      setResponseNote('');
      setFeedbackMsg({
        type: 'success',
        text: `Request has been successfully marked as ${vars.status}.`,
      });
      setTimeout(() => setFeedbackMsg(null), 5000);
    },
    onError: (err: any) => {
      setFeedbackMsg({
        type: 'danger',
        text: err?.response?.data?.message || 'Failed to update request status. Please try again.',
      });
    },
  });

  // Mutation: Publish Availability Slot
  const createSlotMutation = useMutation({
    mutationFn: async (payload: CreateAvailabilitySlot) => {
      const res = await axiosInstance.post('/mentors/availability', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentor-availability-slots'] });
      setSlotStartTime('');
      setSlotEndTime('');
      setAvailabilitySuccessMsg('Availability time slot successfully published!');
      setTimeout(() => setAvailabilitySuccessMsg(null), 5000);
    },
    onError: (err: any) => {
      alert(err?.response?.data?.message || 'Failed to create availability slot.');
    },
  });

  // Mutation: Delete Availability Slot
  const deleteSlotMutation = useMutation({
    mutationFn: async (slotId: string) => {
      await axiosInstance.delete(`/mentors/availability/${slotId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentor-availability-slots'] });
    },
    onError: (err: any) => {
      alert(err?.response?.data?.message || 'Failed to remove slot.');
    },
  });

  // Mutation: Cancel Session
  const cancelSessionMutation = useMutation({
    mutationFn: async ({ sessionId, reason }: { sessionId: string; reason: string }) => {
      const res = await axiosInstance.put(`/mentors/sessions/${sessionId}/cancel`, {
        cancellationReason: reason.trim() || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentor-sessions'] });
      setCancelSessionTarget(null);
      setCancelReason('');
      setFeedbackMsg({
        type: 'success',
        text: 'Session has been cancelled and time slot released.',
      });
      setTimeout(() => setFeedbackMsg(null), 5000);
    },
    onError: (err: any) => {
      alert(err?.response?.data?.message || 'Failed to cancel session.');
    },
  });

  const handleOpenDecisionModal = (req: MentorIncomingRequest, type: 'ACCEPTED' | 'REJECTED') => {
    setDecisionModalRequest(req);
    setDecisionType(type);
    setResponseNote(
      type === 'ACCEPTED'
        ? `Hi ${req.studentName}, I would be happy to mentor your project "${req.ideaTitle}". Please choose an available time slot below to schedule our session!`
        : `Thank you for reaching out, ${req.studentName}. Currently, I am unable to take on mentorship for this project.`
    );
  };

  const handlePublishSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!slotStartTime || !slotEndTime) return;

    createSlotMutation.mutate({
      startTime: new Date(slotStartTime).toISOString(),
      endTime: new Date(slotEndTime).toISOString(),
    });
  };

  const requests = requestsData?.data || [];
  const filteredRequests = requests.filter((r) =>
    statusFilter === 'ALL' ? true : r.status === statusFilter
  );

  const pendingCount = requests.filter((r) => r.status === 'PENDING').length;
  const acceptedCount = requests.filter((r) => r.status === 'ACCEPTED').length;
  const slots = availabilityData?.data || [];
  const sessions = sessionsData?.data || [];

  const getStatusBadge = (status: MentorshipRequestStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return <Badge variant="success">Accepted</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">Declined</Badge>;
      case 'CANCELLED':
        return <Badge variant="gray">Cancelled</Badge>;
      case 'COMPLETED':
        return <Badge variant="info">Completed</Badge>;
      default:
        return <Badge variant="warning">Pending Review</Badge>;
    }
  };

  const formatLocalDateTime = (isoString?: string) => {
    if (!isoString) return 'Not specified';
    try {
      const d = new Date(isoString);
      return d.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-slate-900 flex flex-col font-sans pb-16">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 w-full flex-grow space-y-8">
        
        {/* Banner Welcome Header */}
        <div className="relative p-7 md:p-8 rounded-2xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-800 text-white shadow-xl overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative z-10 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-violet-100">
                <span>🎓</span> Alumni Mentor Portal
              </span>
              {alumniProfile?.industryDomain && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-400/30 backdrop-blur-md text-xs font-bold text-white border border-violet-300/40 shadow-sm">
                  <span>🏷️</span> {alumniProfile.industryDomain}
                </span>
              )}
              {alumniProfile?.verificationStatus && (
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  alumniProfile.verificationStatus === 'VERIFIED'
                    ? 'bg-emerald-500/90 text-white shadow-sm'
                    : alumniProfile.verificationStatus === 'PENDING'
                    ? 'bg-amber-400 text-amber-950 font-bold'
                    : 'bg-rose-500 text-white'
                }`}>
                  {alumniProfile.verificationStatus === 'VERIFIED'
                    ? '✓ Verified Alumni Mentor'
                    : alumniProfile.verificationStatus === 'PENDING'
                    ? '⏳ Verification Pending'
                    : '✕ Revision Needed'}
                </span>
              )}
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                {user ? `${user.firstName} ${user.lastName}` : 'Alumni Mentor Advisory Console'}
              </h1>
              <p className="text-violet-100 text-sm font-medium mt-1">
                {alumniProfile?.headline || 'Review student startup concepts, evaluate AI validation metrics, respond to mentorship requests, and manage session scheduling.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-violet-200 pt-1">
              {alumniProfile?.company && (
                <span className="flex items-center gap-1.5 font-medium">
                  <span>🏢</span> {alumniProfile.company}
                </span>
              )}
              {alumniProfile?.jobTitle && (
                <span className="flex items-center gap-1.5">
                  <span>💼</span> {alumniProfile.jobTitle}
                </span>
              )}
              {alumniProfile && alumniProfile.yearsOfExperience > 0 && (
                <span className="flex items-center gap-1.5">
                  <span>⏱️</span> {alumniProfile.yearsOfExperience}+ Years Experience
                </span>
              )}
              <span className="flex items-center gap-1.5 text-violet-300">
                <span>✉️</span> {user?.email}
              </span>
            </div>
          </div>

          <div className="relative z-10 flex-shrink-0 flex items-center gap-3">
            <Link
              to="/alumni/profile"
              className="px-4 py-2.5 rounded-xl bg-white text-violet-900 hover:bg-violet-50 font-bold text-xs shadow-md transition-all flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>👤</span>
              <span>{alumniProfile?.id ? 'Edit Alumni Profile' : 'Complete Mentor Profile'}</span>
            </Link>
          </div>
        </div>

        {/* Dedicated Domain Expertise Summary Bar */}
        {alumniProfile && alumniProfile.id && (
          <div className="p-4 rounded-xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start md:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-lg flex-shrink-0">
                🎯
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Assigned Mentorship Domain:</span>
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-violet-50 text-violet-800 border border-violet-200">
                    {alumniProfile.industryDomain}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <span className="text-[11px] text-slate-400 font-medium mr-1">Skills:</span>
                  {alumniProfile.skills.slice(0, 5).map((skill, idx) => (
                    <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {skill}
                    </span>
                  ))}
                  {alumniProfile.skills.length > 5 && (
                    <span className="text-[10px] text-slate-400 self-center">+{alumniProfile.skills.length - 5} more</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t md:border-t-0 md:border-l border-slate-100 pt-2 md:pt-0 md:pl-4 text-xs text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Private Request Inbox Active &bull; Max {alumniProfile.maxActiveMentees || 3} Mentees</span>
            </div>
          </div>
        )}

        {/* Verification Status Alert if Pending or Incomplete */}
        {!alumniProfile?.id && (
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 text-violet-900 flex items-center justify-between gap-4">
            <div className="text-xs space-y-0.5">
              <span className="font-bold block text-violet-950">Set Up Your Alumni Profile</span>
              <span className="text-violet-700">Please complete your biography, expertise, and skills to be matched with student startups.</span>
            </div>
            <Link
              to="/alumni/profile"
              className="px-3 py-1.5 bg-violet-600 text-white rounded-lg text-xs font-bold hover:bg-violet-700 flex-shrink-0"
            >
              Set Up Profile →
            </Link>
          </div>
        )}

        {alumniProfile?.id && alumniProfile.verificationStatus === 'PENDING' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-900 flex items-center justify-between gap-4">
            <div className="text-xs space-y-0.5">
              <span className="font-bold block text-amber-950">⏳ Profile Pending College Admin Verification</span>
              <span className="text-amber-800">
                Your profile is submitted and under review by college administration. Once verified, you will appear in student mentor recommendations.
              </span>
            </div>
            <Link
              to="/alumni/profile"
              className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700 flex-shrink-0"
            >
              View Profile →
            </Link>
          </div>
        )}

        {/* Global Feedback Alert */}
        {feedbackMsg && (
          <Alert variant={feedbackMsg.type} title={feedbackMsg.type === 'success' ? 'Success' : 'Notice'}>
            {feedbackMsg.text}
          </Alert>
        )}

        {/* Analytics Counter Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Requests</span>
            <div className="text-2xl font-bold text-slate-800">{requests.length}</div>
            <span className="text-[11px] text-slate-500">All student submissions</span>
          </Card>

          <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Pending Reviews</span>
            <div className="text-2xl font-bold text-amber-600">{pendingCount}</div>
            <span className="text-[11px] text-slate-500">Awaiting your response</span>
          </Card>

          <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Accepted Requests</span>
            <div className="text-2xl font-bold text-emerald-600">{acceptedCount}</div>
            <span className="text-[11px] text-slate-500">Active mentorships</span>
          </Card>

          <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-600">Confirmed Sessions</span>
            <div className="text-2xl font-bold text-violet-600">{sessions.length}</div>
            <span className="text-[11px] text-slate-500">Booked mentorship meetings</span>
          </Card>
        </div>

        {/* Main Tab Controls */}
        <div className="border-b border-slate-200 flex items-center gap-4">
          <button
            onClick={() => setActiveTab('requests')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'requests'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>📬</span> Mentorship Requests
            {pendingCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('availability')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'availability'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>📅</span> My Availability Slots
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'sessions'
                ? 'border-violet-600 text-violet-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>🤝</span> Scheduled Sessions
          </button>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: INCOMING MENTORSHIP REQUESTS                     */}
        {/* ======================================================== */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            
            {/* Status Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-slate-200">
                {(['ALL', 'PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                      statusFilter === filter
                        ? 'bg-violet-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {filter === 'ALL' ? 'All' : filter.charAt(0) + filter.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>

              <span className="text-xs text-slate-400 font-medium">
                Showing {filteredRequests.length} request{filteredRequests.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Loading State */}
            {requestsLoading && (
              <div className="p-12 text-center">
                <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-slate-500 mt-3 font-medium">Loading incoming mentorship requests...</p>
              </div>
            )}

            {/* Error State */}
            {requestsError && (
              <Alert variant="danger" title="Access Error">
                Failed to load incoming mentorship requests. Make sure you are logged in as an active alumni mentor.
              </Alert>
            )}

            {/* Empty State */}
            {!requestsLoading && filteredRequests.length === 0 && (
              <Card className="p-10 text-center bg-white border border-slate-200 rounded-xl space-y-3">
                <div className="w-12 h-12 bg-violet-50 text-violet-600 rounded-full flex items-center justify-center mx-auto text-xl">
                  📭
                </div>
                <h3 className="font-semibold text-slate-800 text-base">No Mentorship Requests</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {statusFilter === 'ALL'
                    ? 'No students have requested mentorship sessions yet. Students will discover your profile through AI recommendations.'
                    : `No requests found with status "${statusFilter}".`}
                </p>
              </Card>
            )}

            {/* Requests Cards List */}
            {!requestsLoading && filteredRequests.length > 0 && (
              <div className="space-y-6">
                {filteredRequests.map((req) => (
                  <Card
                    key={req.requestId}
                    className="p-6 bg-white border border-slate-200 rounded-xl space-y-5 hover:border-violet-300 transition-all shadow-sm"
                  >
                    {/* Top Row: Student & Idea Headline */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center text-sm shadow-sm">
                          {req.studentName.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-base text-slate-900">{req.studentName}</h3>
                            <span className="text-xs text-slate-400">&bull;</span>
                            <span className="text-xs text-slate-600">{req.studentEmail}</span>
                            {req.studentPhoneNumber && (
                              <>
                                <span className="text-xs text-slate-400">&bull;</span>
                                <span className="text-xs text-slate-500">{req.studentPhoneNumber}</span>
                              </>
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className="text-xs font-semibold text-violet-700">Project:</span>
                            <span className="text-xs font-bold text-slate-800">{req.ideaTitle}</span>
                            <Badge variant="primary">{req.ideaCategory || 'Tech'}</Badge>
                            <Badge variant="info">Stage: {req.currentStage || 'IDEA'}</Badge>
                            {req.ideaIndustry && <Badge variant="gray">{req.ideaIndustry}</Badge>}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        {getStatusBadge(req.status)}
                        <span className="text-[10px] text-slate-400 font-medium">
                          Received: {formatLocalDateTime(req.requestedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Concept & Guidance Requested */}
                    <div className="grid md:grid-cols-2 gap-4 text-xs">
                      <div className="bg-slate-50/80 p-3.5 rounded-lg border border-slate-100 space-y-1">
                        <span className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                          Startup Concept
                        </span>
                        <p className="text-slate-700 leading-relaxed">
                          {req.ideaShortDescription || 'No description provided.'}
                        </p>
                      </div>

                      <div className="bg-violet-50/60 p-3.5 rounded-lg border border-violet-100 space-y-1">
                        <span className="font-bold text-violet-800 uppercase text-[10px] tracking-wider block">
                          Requested Guidance
                        </span>
                        <p className="text-slate-800 leading-relaxed italic">
                          "{req.requestedGuidance}"
                        </p>
                      </div>
                    </div>

                    {/* AI Evaluation Snapshot & Why Recommended */}
                    <div className="border-t border-slate-100 pt-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <span>✨</span> AI Evaluation Snapshot
                        </span>
                        {req.riskLevel && (
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                              req.riskLevel === 'LOW'
                                ? 'bg-emerald-100 text-emerald-800'
                                : req.riskLevel === 'HIGH'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            Risk: {req.riskLevel}
                          </span>
                        )}
                      </div>

                      {/* Scores Mini Grid */}
                      <div className="grid grid-cols-3 gap-2">
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Demand Score</span>
                          <span className="text-base font-bold text-violet-700">{req.marketDemandScore ?? 'N/A'}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Innovation</span>
                          <span className="text-base font-bold text-indigo-700">{req.innovationScore ?? 'N/A'}</span>
                        </div>
                        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-center">
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Feasibility</span>
                          <span className="text-base font-bold text-emerald-700">{req.feasibilityScore ?? 'N/A'}</span>
                        </div>
                      </div>

                      {/* AI Summary */}
                      {req.aiSummary && (
                        <p className="text-xs text-slate-600 bg-slate-50/70 p-3 rounded-lg border border-slate-100 italic">
                          "{req.aiSummary}"
                        </p>
                      )}

                      {/* Why Recommended */}
                      {req.whyRecommended && (
                        <div className="text-xs text-slate-700 bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-100 flex items-start gap-1.5">
                          <span className="text-emerald-700 font-bold">🎯 Matching Context:</span>
                          <span>{req.whyRecommended}</span>
                        </div>
                      )}
                    </div>

                    {/* Mentor Response Note (if already responded) */}
                    {req.responseNote && (
                      <div className="text-xs p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <strong className="text-slate-700 block mb-1">Your Response to Student:</strong>
                        <p className="text-slate-600 italic">"{req.responseNote}"</p>
                      </div>
                    )}

                    {/* Action Buttons for PENDING requests */}
                    {req.status === 'PENDING' && (
                      <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-3">
                        <Button
                          onClick={() => handleOpenDecisionModal(req, 'REJECTED')}
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-semibold"
                        >
                          Decline Request
                        </Button>
                        <Button
                          onClick={() => handleOpenDecisionModal(req, 'ACCEPTED')}
                          variant="primary"
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700 font-semibold shadow-sm"
                        >
                          Accept Mentorship
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: AVAILABILITY SLOTS MANAGER                        */}
        {/* ======================================================== */}
        {activeTab === 'availability' && (
          <div className="space-y-6">
            
            {/* Publish Time Slot Card */}
            <Card className="p-6 bg-white border border-slate-200 rounded-xl space-y-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <span>⏰</span> Publish New Availability Slot
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Set open meeting windows for students with accepted mentorship requests to book.
                </p>
              </div>

              {availabilitySuccessMsg && (
                <Alert variant="success" title="Slot Added">
                  {availabilitySuccessMsg}
                </Alert>
              )}

              <form onSubmit={handlePublishSlot} className="grid sm:grid-cols-3 gap-4 items-end">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Session Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={slotStartTime}
                    onChange={(e) => setSlotStartTime(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Session End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={slotEndTime}
                    onChange={(e) => setSlotEndTime(e.target.value)}
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                  />
                </div>

                <div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    disabled={createSlotMutation.isPending || !slotStartTime || !slotEndTime}
                    className="w-full bg-violet-600 hover:bg-violet-700 font-semibold"
                  >
                    {createSlotMutation.isPending ? 'Publishing...' : '+ Publish Time Slot'}
                  </Button>
                </div>
              </form>
            </Card>

            {/* List of Published Slots */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">
                Your Published Availability Slots ({slots.length})
              </h3>

              {availabilityLoading && (
                <div className="p-8 text-center">
                  <div className="w-8 h-8 border-3 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                </div>
              )}

              {!availabilityLoading && slots.length === 0 && (
                <Card className="p-8 text-center bg-white border border-slate-200 rounded-xl space-y-2">
                  <p className="text-xs text-slate-500">No availability slots published yet. Use the form above to add meeting times.</p>
                </Card>
              )}

              {!availabilityLoading && slots.length > 0 && (
                <div className="grid md:grid-cols-2 gap-4">
                  {slots.map((slot) => (
                    <Card
                      key={slot.id}
                      className="p-4 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="font-bold text-slate-800">
                          {formatLocalDateTime(slot.startTime)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          to {formatLocalDateTime(slot.endTime)}
                        </div>
                        <div>
                          {slot.isBooked ? (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 font-bold text-[10px]">
                              ✓ Booked by Student
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              Open for Booking
                            </span>
                          )}
                        </div>
                      </div>

                      {!slot.isBooked && (
                        <Button
                          onClick={() => {
                            if (window.confirm('Are you sure you want to remove this time slot?')) {
                              deleteSlotMutation.mutate(slot.id);
                            }
                          }}
                          variant="ghost"
                          size="sm"
                          className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 text-xs"
                        >
                          Remove
                        </Button>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: SCHEDULED MENTORSHIP SESSIONS                     */}
        {/* ======================================================== */}
        {activeTab === 'sessions' && (
          <div className="space-y-6">
            <div>
              <h3 className="font-bold text-base text-slate-900">Confirmed Mentorship Sessions</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Active sessions booked by students with direct meeting links.
              </p>
            </div>

            {sessionsLoading && (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-3 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            )}

            {!sessionsLoading && sessions.length === 0 && (
              <Card className="p-8 text-center bg-white border border-slate-200 rounded-xl space-y-2">
                <div className="text-xl">🤝</div>
                <h4 className="font-semibold text-slate-800 text-sm">No Scheduled Sessions Yet</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Once you accept a request and the student books one of your published time slots, the confirmed session will appear here.
                </p>
              </Card>
            )}

            {!sessionsLoading && sessions.length > 0 && (
              <div className="grid md:grid-cols-2 gap-4">
                {sessions.map((session) => (
                  <Card
                    key={session.id}
                    className="p-5 bg-white border border-slate-200 rounded-xl space-y-4 hover:border-violet-300 transition-all shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{session.ideaTitle}</h4>
                        <p className="text-xs text-slate-600">Student: <strong>{session.studentName}</strong> ({session.studentEmail})</p>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          session.status === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs">
                      <div className="text-slate-500">Scheduled Time:</div>
                      <div className="font-semibold text-slate-800">
                        {formatLocalDateTime(session.startTime)} &mdash; {formatLocalDateTime(session.endTime)}
                      </div>
                    </div>

                    {session.meetingLink && session.status === 'CONFIRMED' && (
                      <div className="p-3 bg-violet-50 rounded-lg border border-violet-100 flex items-center justify-between gap-2">
                        <span className="text-xs text-violet-900 font-medium truncate">
                          {session.meetingLink}
                        </span>
                        <Link
                          to={`/sessions/${session.id}`}
                          className="px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-md whitespace-nowrap shadow-sm inline-flex items-center gap-1"
                        >
                          <span>📹</span> Join &rarr;
                        </Link>
                      </div>
                    )}

                    {session.cancellationReason && (
                      <div className="text-xs p-2.5 bg-rose-50 text-rose-800 rounded-lg">
                        <strong>Reason:</strong> {session.cancellationReason}
                      </div>
                    )}

                    {session.status === 'CONFIRMED' && (
                      <div className="border-t border-slate-100 pt-3 flex justify-end">
                        <Button
                          onClick={() => setCancelSessionTarget(session)}
                          variant="ghost"
                          size="sm"
                          className="text-rose-600 hover:text-rose-700 text-xs"
                        >
                          Cancel Session
                        </Button>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* DECISION MODAL (ACCEPT / REJECT)                         */}
        {/* ======================================================== */}
        {decisionModalRequest && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in duration-200">
              
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {decisionType === 'ACCEPTED' ? 'Accept Mentorship Request' : 'Decline Mentorship Request'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Student: {decisionModalRequest.studentName} &bull; {decisionModalRequest.ideaTitle}
                  </p>
                </div>
                <button
                  onClick={() => setDecisionModalRequest(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-700 block">
                  {decisionType === 'ACCEPTED'
                    ? 'Message to Student (Welcome / guidance instructions):'
                    : 'Reason or Feedback for Declining (Optional):'}
                </label>
                <textarea
                  rows={4}
                  value={responseNote}
                  onChange={(e) => setResponseNote(e.target.value)}
                  placeholder="Enter message for the student..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  onClick={() => setDecisionModalRequest(null)}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() =>
                    decisionMutation.mutate({
                      requestId: decisionModalRequest.requestId,
                      status: decisionType,
                      note: responseNote,
                    })
                  }
                  variant="primary"
                  size="sm"
                  disabled={decisionMutation.isPending}
                  className={
                    decisionType === 'ACCEPTED'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }
                >
                  {decisionMutation.isPending
                    ? 'Updating...'
                    : decisionType === 'ACCEPTED'
                    ? 'Confirm Acceptance'
                    : 'Confirm Decline'}
                </Button>
              </div>

            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* SESSION CANCELLATION MODAL                               */}
        {/* ======================================================== */}
        {cancelSessionTarget && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in duration-200">
              
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Cancel Mentorship Session</h3>
                  <p className="text-xs text-slate-500">
                    Session with {cancelSessionTarget.studentName} on {formatLocalDateTime(cancelSessionTarget.startTime)}
                  </p>
                </div>
                <button
                  onClick={() => setCancelSessionTarget(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Cancellation Reason:
                </label>
                <textarea
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please provide a brief reason for cancelling this session..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  onClick={() => setCancelSessionTarget(null)}
                  variant="outline"
                  size="sm"
                >
                  Keep Session
                </Button>
                <Button
                  onClick={() =>
                    cancelSessionMutation.mutate({
                      sessionId: cancelSessionTarget.id,
                      reason: cancelReason,
                    })
                  }
                  variant="primary"
                  size="sm"
                  disabled={cancelSessionMutation.isPending}
                  className="bg-rose-600 hover:bg-rose-700"
                >
                  {cancelSessionMutation.isPending ? 'Cancelling...' : 'Confirm Cancellation'}
                </Button>
              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default MentorDashboardPage;
