import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import type { StartupIdea, ApiResponse, IdeaStatus, IdeaAnalysis } from '../types/idea';
import type {
  MentorRecommendation,
  MentorshipRequest,
  MentorshipRequestCreate,
  MentorAvailabilitySlot,
  MentorshipSession
} from '../types/mentor';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';

/**
 * IdeaDetailsPage: End-to-end startup idea workflow including:
 * 1. Idea Submission and Status Management
 * 2. AI Startup Evaluation Report & Scoring
 * 3. AI-Driven Alumni Mentor Recommendations & Mentorship Requests
 * 4. Slot Booking and Session Management for Accepted Requests
 */
export const IdeaDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Local state for Mentor Matching discovery & request modal
  const [showMentorSection, setShowMentorSection] = useState(false);
  const [guidanceQuery, setGuidanceQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'feasibility' | 'business' | 'roadmap' | 'risks'>('overview');
  const [selectedMentor, setSelectedMentor] = useState<MentorRecommendation | null>(null);
  const [requestGuidanceText, setRequestGuidanceText] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [requestNotes, setRequestNotes] = useState('');
  const [requestSuccessMessage, setRequestSuccessMessage] = useState<string | null>(null);

  // Slot Booking Modal State
  const [bookingRequest, setBookingRequest] = useState<MentorshipRequest | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [bookingNotes, setBookingNotes] = useState<string>('');

  // 1. Fetch startup idea details
  const {
    data: ideaData,
    isLoading: ideaLoading,
    error: ideaError,
  } = useQuery<ApiResponse<StartupIdea>>({
    queryKey: ['idea-details', id],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<StartupIdea>>(`/ideas/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  // 2. Fetch persisted AI analysis for this idea (if any exists)
  const {
    data: analysisData,
    isLoading: analysisLoading,
  } = useQuery<ApiResponse<IdeaAnalysis>>({
    queryKey: ['idea-analysis', id],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<IdeaAnalysis>>(`/ideas/${id}/analysis`);
      return res.data;
    },
    enabled: !!id,
  });

  // 3. Fetch recommended mentors for this idea
  const {
    data: mentorsData,
    isLoading: mentorsLoading,
    refetch: refetchMentors,
  } = useQuery<ApiResponse<MentorRecommendation[]>>({
    queryKey: ['mentor-recommendations', id, guidanceQuery],
    queryFn: async () => {
      const params = new URLSearchParams({ ideaId: id as string });
      if (guidanceQuery.trim()) {
        params.append('guidance', guidanceQuery.trim());
      }
      const res = await axiosInstance.get<ApiResponse<MentorRecommendation[]>>(`/mentors/recommendations?${params.toString()}`);
      return res.data;
    },
    enabled: !!id && showMentorSection,
  });

  // 4. Fetch existing mentorship requests for this idea
  const {
    data: requestsData,
  } = useQuery<ApiResponse<MentorshipRequest[]>>({
    queryKey: ['mentorship-requests', id],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorshipRequest[]>>(`/mentors/ideas/${id}/requests`);
      return res.data;
    },
    enabled: !!id,
  });

  // Submit Idea mutation (locks idea)
  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post<ApiResponse<StartupIdea>>(`/ideas/${id}/submit`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['idea-details', id] });
    },
  });

  // Delete Idea mutation
  const deleteMutation = useMutation({
    mutationFn: async () => {
      await axiosInstance.delete(`/ideas/${id}`);
    },
    onSuccess: () => {
      navigate('/');
    },
  });

  // Trigger AI analysis mutation
  const analyzeMutation = useMutation({
    mutationFn: async () => {
      const res = await axiosInstance.post<ApiResponse<IdeaAnalysis>>(`/ideas/${id}/analyze`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['idea-analysis', id] });
      queryClient.invalidateQueries({ queryKey: ['mentor-recommendations', id] });
    },
  });

  // 5. Fetch all my sessions to check if any request already has a booked session
  const { data: mySessionsData } = useQuery<ApiResponse<MentorshipSession[]>>({
    queryKey: ['my-mentorship-sessions'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorshipSession[]>>('/mentors/sessions/my');
      return res.data;
    },
    enabled: !!id,
  });

  // 6. Fetch available slots when a student is booking a slot for an accepted request
  const { data: availableSlotsData, isLoading: slotsLoading } = useQuery<ApiResponse<MentorAvailabilitySlot[]>>({
    queryKey: ['mentor-available-slots', bookingRequest?.mentorId],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorAvailabilitySlot[]>>(`/mentors/${bookingRequest?.mentorId}/availability`);
      return res.data;
    },
    enabled: !!bookingRequest?.mentorId,
  });

  // Submit Mentorship Request mutation
  const mentorshipRequestMutation = useMutation({
    mutationFn: async (payload: MentorshipRequestCreate) => {
      const res = await axiosInstance.post<ApiResponse<MentorshipRequest>>(`/mentors/ideas/${id}/requests`, payload);
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['mentorship-requests', id] });
      setSelectedMentor(null);
      setRequestGuidanceText('');
      setPreferredDate('');
      setRequestNotes('');
      setRequestSuccessMessage(`Mentorship request successfully sent to ${res.data.mentorName}!`);
      setTimeout(() => setRequestSuccessMessage(null), 6000);
    },
  });

  // Book Session mutation
  const bookSessionMutation = useMutation({
    mutationFn: async ({ requestId, slotId, notes }: { requestId: string; slotId: string; notes?: string }) => {
      const res = await axiosInstance.post<ApiResponse<MentorshipSession>>(`/mentors/requests/${requestId}/book-session`, {
        slotId,
        notes: notes?.trim() || undefined,
      });
      return res.data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['mentorship-requests', id] });
      queryClient.invalidateQueries({ queryKey: ['my-mentorship-sessions'] });
      setBookingRequest(null);
      setSelectedSlotId('');
      setBookingNotes('');
      setRequestSuccessMessage(`Mentorship session successfully booked with ${res.data.mentorName} for ${new Date(res.data.startTime).toLocaleString()}!`);
      setTimeout(() => setRequestSuccessMessage(null), 7000);
    },
    onError: (err: any) => {
      alert(err?.response?.data?.message || 'Failed to book session.');
    },
  });

  // Cancel Session mutation
  const cancelSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const res = await axiosInstance.put<ApiResponse<MentorshipSession>>(`/mentors/sessions/${sessionId}/cancel`, {
        cancellationReason: 'Cancelled by student',
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mentorship-requests', id] });
      queryClient.invalidateQueries({ queryKey: ['my-mentorship-sessions'] });
      setRequestSuccessMessage('Session booking cancelled and time slot released.');
      setTimeout(() => setRequestSuccessMessage(null), 5000);
    },
  });

  const handleSubmitting = () => {
    if (window.confirm('Are you sure you want to submit this idea? Submitting locks it for official review and enables AI evaluation.')) {
      submitMutation.mutate();
    }
  };

  const handleDeleting = () => {
    if (window.confirm('Are you sure you want to delete this draft idea?')) {
      deleteMutation.mutate();
    }
  };

  const handleAnalyze = () => {
    analyzeMutation.mutate();
  };

  const handleOpenMentorshipModal = (mentor: MentorRecommendation) => {
    setSelectedMentor(mentor);
    setRequestGuidanceText(
      mentor.requestedGuidanceAlignment ||
      `Hello ${mentor.fullName}, I would appreciate your mentorship on validating our ${idea?.category?.name || 'startup'} idea, focusing on product-market fit and growth.`
    );
  };

  const handleSubmitMentorshipRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMentor) return;

    mentorshipRequestMutation.mutate({
      mentorId: selectedMentor.mentorId,
      requestedGuidance: requestGuidanceText.trim(),
      scheduledAt: preferredDate ? new Date(preferredDate).toISOString() : undefined,
      notes: requestNotes.trim() || undefined,
      whyRecommended: selectedMentor.matchReasons.join('; '),
    });
  };

  const getStatusVariant = (s: IdeaStatus) => {
    switch (s) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      case 'UNDER_REVIEW': return 'warning';
      case 'SUBMITTED': return 'info';
      default: return 'gray';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk?.toUpperCase()) {
      case 'LOW': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'MEDIUM': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'HIGH': return 'text-rose-700 bg-rose-50 border-rose-200';
      default: return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 65) return 'text-violet-600 bg-violet-50 border-violet-200';
    if (score >= 50) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  if (ideaLoading) {
    return (
      <div className="min-h-screen bg-[#F5F3FF] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (ideaError || !ideaData) {
    return (
      <div className="min-h-screen bg-[#F5F3FF] flex items-center justify-center p-6">
        <div className="max-w-md w-full text-center space-y-4">
          <Alert variant="danger" title="Access Error">
            Failed to retrieve startup details or you do not have appropriate view permissions.
          </Alert>
          <Button onClick={() => navigate('/')} variant="outline" size="sm">
            Go back
          </Button>
        </div>
      </div>
    );
  }

  const idea = ideaData.data;
  const analysis = analysisData?.data;
  const mentors = mentorsData?.data || [];
  const mentorshipRequests = requestsData?.data || [];

  return (
    <div className="min-h-screen bg-[#F8F7FF] text-slate-900 flex flex-col font-sans pb-16">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 md:px-6 py-8 w-full flex-grow space-y-8">
        
        {/* Navigation Action Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            size="sm"
          >
            &larr; Back to list
          </Button>

          <div className="flex items-center space-x-2">
            {idea.status === 'DRAFT' ? (
              <>
                <Link to={`/ideas/${idea.id}/edit`}>
                  <Button variant="outline" size="sm">
                    Edit
                  </Button>
                </Link>
                <Button
                  onClick={handleDeleting}
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  disabled={deleteMutation.isPending}
                >
                  Delete
                </Button>
                <Button
                  onClick={handleSubmitting}
                  variant="primary"
                  size="sm"
                  disabled={submitMutation.isPending}
                >
                  {submitMutation.isPending ? 'Submitting...' : 'Submit Idea'}
                </Button>
              </>
            ) : (
              <Badge variant={getStatusVariant(idea.status)}>
                Status: {idea.status}
              </Badge>
            )}
          </div>
        </div>

        {/* Global Feedback Banner */}
        {requestSuccessMessage && (
          <Alert variant="success" title="Mentorship Request Sent">
            {requestSuccessMessage}
          </Alert>
        )}

        {/* Startup Idea Details Card */}
        <Card className="p-6 md:p-8 space-y-6 bg-white shadow-sm border border-slate-200 rounded-xl">
          
          {/* Header Row */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">{idea.category?.name || 'Category'}</Badge>
              <Badge variant="info">Stage: {idea.currentStage}</Badge>
              <Badge variant="gray">Visibility: {idea.visibility}</Badge>
              <Badge variant={getStatusVariant(idea.status)}>{idea.status}</Badge>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              {idea.title}
            </h1>

            <div className="flex items-center space-x-2 text-xs text-slate-500 font-medium">
              <span>Proposed by: <strong className="text-slate-700">{idea.studentName}</strong></span>
              <span>&bull;</span>
              <span>Created: {new Date(idea.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Short Concept */}
          <div className="border-t border-slate-100 pt-5 space-y-2">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Concept Summary</h4>
            <p className="text-slate-700 leading-relaxed text-sm">
              {idea.shortDescription}
            </p>
          </div>

          {/* Industry & Audience */}
          <div className="grid md:grid-cols-2 gap-6 border-t border-slate-100 pt-5">
            <div className="space-y-1">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Target Industry</h4>
              <p className="text-slate-800 text-sm font-semibold">{idea.industry}</p>
            </div>
            <div className="space-y-1">
              <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Target Audience</h4>
              <p className="text-slate-800 text-sm font-semibold">{idea.targetAudience}</p>
            </div>
          </div>

          {/* Problem Statement */}
          <div className="border-t border-slate-100 pt-5 space-y-2">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Problem Statement</h4>
            <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-wrap">
              {idea.problemStatement}
            </p>
          </div>

          {/* Proposed Solution */}
          <div className="border-t border-slate-100 pt-5 space-y-2">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Proposed Solution</h4>
            <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-wrap">
              {idea.proposedSolution}
            </p>
          </div>
        </Card>

        {/* ======================================================== */}
        {/* 2. AI STARTUP EVALUATION SECTION                         */}
        {/* ======================================================== */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-violet-100 text-violet-700 text-sm">✨</span>
                AI Startup Evaluation
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Multi-dimensional viability analysis, risk discovery, and market potential assessment.
              </p>
            </div>

            {/* Actions: Analyze / Re-analyze */}
            {idea.status !== 'DRAFT' && (
              <div className="flex items-center gap-2">
                {analysis ? (
                  <Button
                    onClick={handleAnalyze}
                    variant="outline"
                    size="sm"
                    disabled={analyzeMutation.isPending}
                    className="border-violet-300 text-violet-700 hover:bg-violet-50"
                  >
                    {analyzeMutation.isPending ? 'Re-analyzing...' : '🔄 Re-analyze Idea'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleAnalyze}
                    variant="primary"
                    size="sm"
                    disabled={analyzeMutation.isPending}
                    className="bg-violet-600 hover:bg-violet-700 shadow-sm"
                  >
                    {analyzeMutation.isPending ? 'Analyzing with AI...' : '✨ Analyze Idea with AI'}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Draft Notice */}
          {idea.status === 'DRAFT' && !analysis && (
            <Card className="p-6 bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-100 text-center space-y-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm text-xl">
                🔒
              </div>
              <h3 className="font-semibold text-slate-800 text-base">Submit Idea to Unlock AI Evaluation</h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Once you submit this startup draft, ThinkNova’s AI engine will evaluate your problem-solution fit, market scope, technical feasibility, and match you with alumni mentors.
              </p>
              <Button onClick={handleSubmitting} variant="primary" size="sm">
                Submit Idea Now
              </Button>
            </Card>
          )}

          {/* Loading State during Analysis */}
          {(analyzeMutation.isPending || (analysisLoading && !analysisData)) && (
            <Card className="p-8 text-center space-y-4 bg-white border border-slate-200">
              <div className="w-10 h-10 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <div>
                <h4 className="font-semibold text-slate-800">Evaluating Startup with AI Engine...</h4>
                <p className="text-xs text-slate-500 mt-1">
                  Synthesizing business model, technical feasibility, market scope, and capability gaps.
                </p>
              </div>
            </Card>
          )}

          {/* Analysis Report Present */}
          {analysis && !analyzeMutation.isPending && (
            <div className="space-y-6">
              
              {/* Provenance & Disclaimer Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-violet-50/70 border border-violet-100 rounded-xl p-4 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-violet-900">Analysis Engine:</span>
                  {analysis.evaluationSource === 'GEMINI_API' ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                      ✓ Google Gemini 1.5 Flash API
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-semibold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-full">
                      ⚡ ThinkNova Contextual Evaluation Engine
                    </span>
                  )}
                  <span className="text-slate-400">|</span>
                  <span>Generated: {new Date(analysis.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="text-slate-500 italic max-w-lg">
                  {analysis.scoreDisclaimer || 'Scores are preliminary estimates based on submitted conceptual information, not verified market research.'}
                </div>
              </div>

              {/* Score Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                
                {/* Market Demand Score */}
                <Card className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Market Demand
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-2xl font-bold px-2 py-0.5 rounded-lg border ${getScoreColor(analysis.marketDemandScore)}`}>
                      {analysis.marketDemandScore}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-violet-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.marketDemandScore}%` }}
                    />
                  </div>
                </Card>

                {/* Innovation Score */}
                <Card className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Innovation & Moat
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-2xl font-bold px-2 py-0.5 rounded-lg border ${getScoreColor(analysis.innovationScore)}`}>
                      {analysis.innovationScore}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.innovationScore}%` }}
                    />
                  </div>
                </Card>

                {/* Feasibility Score */}
                <Card className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Feasibility
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-2xl font-bold px-2 py-0.5 rounded-lg border ${getScoreColor(analysis.feasibilityScore)}`}>
                      {analysis.feasibilityScore}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">/ 100</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${analysis.feasibilityScore}%` }}
                    />
                  </div>
                </Card>

                {/* Overall Risk Level */}
                <Card className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Overall Risk
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className={`text-sm font-bold px-2.5 py-1 rounded-lg border uppercase tracking-wider ${getRiskColor(analysis.riskLevel)}`}>
                      {analysis.riskLevel}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-tight">
                    {analysis.riskLevel === 'LOW' && 'High feasibility and direct market need.'}
                    {analysis.riskLevel === 'MEDIUM' && 'Viable with targeted MVP validation.'}
                    {analysis.riskLevel === 'HIGH' && 'Requires fundamental hypothesis tests.'}
                  </p>
                </Card>
              </div>

              {/* Executive Summary Card */}
              <Card className="p-6 bg-white border border-slate-200 rounded-xl space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span>💡</span> Executive Incubation Summary
                </h3>
                <p className="text-slate-800 text-sm leading-relaxed italic bg-slate-50/70 p-4 rounded-lg border border-slate-100">
                  "{analysis.summary}"
                </p>
              </Card>

              {/* Detailed Analysis Tabs */}
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
                  {[
                    { key: 'overview', label: 'Problem & Market' },
                    { key: 'feasibility', label: 'Tech & Operations' },
                    { key: 'business', label: 'Business Model' },
                    { key: 'roadmap', label: 'MVP Roadmap' },
                    { key: 'risks', label: 'Risks & Assumptions' },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key as any)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                        activeTab === tab.key
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Tab: Problem & Market */}
                {activeTab === 'overview' && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700">
                        Problem Validation & Customer Pain
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {analysis.problemValidation || analysis.strengths?.[0] || 'Clear customer problem identified in target industry.'}
                      </p>
                    </Card>

                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                        Market Scope & Demographic
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {analysis.targetMarketAnalysis || 'Addressable market encompasses high-demand user cohorts with clear expansion opportunities.'}
                      </p>
                    </Card>

                    {/* Strengths & Weaknesses */}
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                        <span>✓</span> Key Strengths
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                        {analysis.strengths?.map((s, idx) => (
                          <li key={idx} className="leading-relaxed">{s}</li>
                        ))}
                      </ul>
                    </Card>

                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                        <span>⚠️</span> Areas for Improvement
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside">
                        {analysis.weaknesses?.map((w, idx) => (
                          <li key={idx} className="leading-relaxed">{w}</li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                )}

                {/* Tab: Tech & Operations */}
                {activeTab === 'feasibility' && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Technical Architecture & Complexity
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {analysis.technicalFeasibilityAnalysis || 'Modern cloud infrastructure and framework integration support initial MVP execution.'}
                      </p>
                    </Card>

                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Operational Feasibility & Compliance
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {analysis.operationalFeasibilityAnalysis || 'Standard operational procedures apply. Ensure initial user data privacy and security fundamentals are maintained.'}
                      </p>
                    </Card>

                    {/* Required Skills & Capability Gaps */}
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3 md:col-span-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-violet-700">
                        Required Core Competencies & Capability Gaps
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <span className="text-xs text-slate-500 font-medium block mb-1.5">Critical Domain Skills Needed:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {analysis.requiredSkills?.map((skill, idx) => (
                              <span key={idx} className="text-xs px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 border border-violet-200 font-medium">
                                {skill}
                              </span>
                            )) || <span className="text-xs text-slate-400">Core engineering and product strategy</span>}
                          </div>
                        </div>

                        {analysis.capabilityGaps && analysis.capabilityGaps.length > 0 && (
                          <div className="pt-2 border-t border-slate-100">
                            <span className="text-xs text-slate-500 font-medium block mb-1">Identified Capability Gaps (Recommended for Mentorship):</span>
                            <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                              {analysis.capabilityGaps.map((gap, idx) => (
                                <li key={idx}>{gap}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                )}

                {/* Tab: Business Model */}
                {activeTab === 'business' && (
                  <div className="space-y-4">
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Monetization Pathways & Revenue Opportunities
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                        {analysis.businessModelInsights?.map((item, idx) => (
                          <li key={idx} className="leading-relaxed">{item}</li>
                        )) || (
                          <>
                            <li>Tiered B2B SaaS subscription based on active user volume.</li>
                            <li>Usage-based API or premium analytics add-ons.</li>
                            <li>Freemium onboarding to accelerate initial viral user acquisition.</li>
                          </>
                        )}
                      </ul>
                    </Card>

                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                        Differentiation & Competitive Advantage
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                        {analysis.differentiationSuggestions?.map((d, idx) => (
                          <li key={idx} className="leading-relaxed">{d}</li>
                        )) || (
                          <li>Deliver demonstrable value within the first 5 minutes of user onboarding.</li>
                        )}
                      </ul>
                    </Card>
                  </div>
                )}

                {/* Tab: MVP Roadmap */}
                {activeTab === 'roadmap' && (
                  <div className="space-y-4">
                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                        MVP Scope Recommendations
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                        {analysis.mvpScopeRecommendations?.map((rec, idx) => (
                          <li key={idx} className="leading-relaxed">{rec}</li>
                        )) || (
                          <>
                            <li>Focus strictly on the core friction point before secondary feature additions.</li>
                            <li>Deploy lightweight clickable prototype to measure user feedback velocity.</li>
                          </>
                        )}
                      </ul>
                    </Card>

                    <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                        Actionable Validation Milestones
                      </h4>
                      <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside">
                        {analysis.recommendations?.map((r, idx) => (
                          <li key={idx} className="leading-relaxed">{r}</li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                )}

                {/* Tab: Risks & Assumptions */}
                {activeTab === 'risks' && (
                  <Card className="p-5 bg-white border border-slate-200 rounded-xl space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                      Unverified Assumptions & Operational Risks
                    </h4>
                    <p className="text-xs text-slate-500">
                      These points represent critical assumptions that should be tested through discovery interviews and prototype validation:
                    </p>
                    <ul className="text-xs text-slate-700 space-y-2 list-disc list-inside pt-1">
                      {analysis.risksAndAssumptions?.map((risk, idx) => (
                        <li key={idx} className="leading-relaxed">{risk}</li>
                      )) || (
                        <>
                          <li>Assumption: Target customers are actively seeking an alternative to current ad-hoc workflows.</li>
                          <li>Assumption: Problem severity justifies ongoing paid subscription commitment.</li>
                        </>
                      )}
                    </ul>
                  </Card>
                )}
              </div>

              {/* Find Recommended Mentors CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl text-white shadow-sm">
                <div>
                  <h3 className="font-bold text-base flex items-center gap-2">
                    <span>🤝</span> Match with Alumni Mentors
                  </h3>
                  <p className="text-xs text-violet-100 mt-1 max-w-xl">
                    Connect with alumni founders and industry leaders with domain experience in {idea.category?.name || 'this industry'} to overcome identified capability gaps.
                  </p>
                </div>

                <Button
                  onClick={() => {
                    setShowMentorSection(true);
                    setTimeout(() => {
                      document.getElementById('mentor-discovery-section')?.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }}
                  variant="secondary"
                  size="md"
                  className="bg-white text-violet-800 hover:bg-violet-50 font-bold whitespace-nowrap shadow"
                >
                  Find Recommended Mentors &rarr;
                </Button>
              </div>

            </div>
          )}
        </section>

        {/* ======================================================== */}
        {/* 3. ALUMNI MENTOR DISCOVERY & MATCHING SECTION            */}
        {/* ======================================================== */}
        {showMentorSection && (
          <section id="mentor-discovery-section" className="space-y-6 pt-6 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span>🎓</span> Recommended Alumni Mentors
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ranked by domain alignment, technical competencies, and your requested guidance.
                </p>
              </div>

              {/* Guidance Search Box */}
              <div className="flex items-center gap-2 max-w-sm w-full">
                <input
                  type="text"
                  placeholder="Specific guidance needed (e.g. B2B sales, fundraising)..."
                  value={guidanceQuery}
                  onChange={(e) => setGuidanceQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && refetchMentors()}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 bg-white"
                />
                <Button
                  onClick={() => refetchMentors()}
                  variant="outline"
                  size="sm"
                  className="text-xs whitespace-nowrap"
                >
                  Filter
                </Button>
              </div>
            </div>

            {/* Mentors Loading State */}
            {mentorsLoading && (
              <div className="grid md:grid-cols-2 gap-4">
                {[1, 2].map((i) => (
                  <Card key={i} className="p-6 bg-white border border-slate-200 animate-pulse space-y-4">
                    <div className="h-5 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-4 bg-slate-200 rounded w-2/3"></div>
                    <div className="h-16 bg-slate-100 rounded"></div>
                  </Card>
                ))}
              </div>
            )}

            {/* Empty State: No Mentors Found */}
            {!mentorsLoading && mentors.length === 0 && (
              <Card className="p-8 text-center bg-white border border-slate-200 rounded-xl space-y-3">
                <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto text-xl">
                  🔍
                </div>
                <h3 className="font-semibold text-slate-800 text-base">No Matching Alumni Mentors Found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                  We could not find active alumni mentors matching this idea's specific sector ({idea.category?.name || 'domain'}) and skill criteria. Mentor profiles need to be added or verified in this category by an incubator administrator.
                </p>
                {guidanceQuery && (
                  <Button
                    onClick={() => {
                      setGuidanceQuery('');
                      setTimeout(() => refetchMentors(), 50);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Clear Search Filter
                  </Button>
                )}
              </Card>
            )}

            {/* Mentors Cards Grid */}
            {!mentorsLoading && mentors.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6">
                {mentors.map((mentor) => (
                  <Card
                    key={mentor.mentorId}
                    className="p-6 bg-white border border-slate-200 rounded-xl space-y-4 hover:border-violet-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      {/* Mentor Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-bold text-base text-slate-900">{mentor.fullName}</h3>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                              ✓ Verified Alumni
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 border border-violet-200">
                              {mentor.industryDomain}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 font-medium mt-0.5">{mentor.headline}</p>
                          <p className="text-[11px] text-slate-400">{mentor.company} &bull; {mentor.yearsOfExperience} yrs experience</p>
                        </div>

                        {/* Match Fit Score */}
                        <div className="text-right">
                          <span className="inline-block text-xs font-bold px-2.5 py-1 rounded-lg bg-violet-100 text-violet-800 border border-violet-200">
                            {mentor.matchScore}% Match
                          </span>
                        </div>
                      </div>

                      {/* Bio */}
                      <p className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3 line-clamp-3">
                        {mentor.bio}
                      </p>

                      {/* Explainable Match Reasons */}
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                          Why Recommended:
                        </span>
                        <ul className="text-[11px] text-slate-700 space-y-1">
                          {mentor.matchReasons.map((reason, idx) => (
                            <li key={idx} className="flex items-start gap-1.5 leading-snug">
                              <span className="text-violet-600 font-bold text-xs mt-[-1px]">&bull;</span>
                              <span>{reason}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Skills Tags */}
                      <div className="flex flex-wrap gap-1 pt-1">
                        {mentor.skills.slice(0, 4).map((skill, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action */}
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
                      <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                        Available for Sessions
                      </span>

                      <Button
                        onClick={() => handleOpenMentorshipModal(mentor)}
                        variant="primary"
                        size="sm"
                        className="bg-violet-600 hover:bg-violet-700 text-xs font-semibold"
                      >
                        Request Mentorship
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Existing Mentorship Requests for this idea */}
            {mentorshipRequests.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <span>📬</span> Mentorship Requests for this Idea ({mentorshipRequests.length})
                </h3>
                <div className="space-y-3">
                  {mentorshipRequests.map((req) => {
                    const confirmedSession = (mySessionsData?.data || []).find(
                      (s) => s.requestId === req.id && s.status === 'CONFIRMED'
                    );

                    return (
                      <div
                        key={req.id}
                        className="p-5 bg-white border border-slate-200 rounded-xl space-y-3 shadow-sm hover:border-violet-300 transition-all text-xs"
                      >
                        {/* Header */}
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-slate-100 pb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <strong className="text-slate-800 text-sm">{req.mentorName}</strong>
                              <span className="text-slate-400">&bull;</span>
                              <span className="text-slate-500">{req.mentorHeadline}</span>
                            </div>
                            <span className="text-[11px] text-slate-400 mt-0.5 block">
                              Requested on {new Date(req.createdAt).toLocaleDateString()}
                              {req.scheduledAt && ` &bull; Scheduled for ${new Date(req.scheduledAt).toLocaleString()}`}
                            </span>
                          </div>

                          <div>
                            <span
                              className={`px-2.5 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider ${
                                req.status === 'ACCEPTED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : req.status === 'REJECTED'
                                  ? 'bg-rose-100 text-rose-800'
                                  : req.status === 'CANCELLED'
                                  ? 'bg-slate-100 text-slate-600'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {req.status}
                            </span>
                          </div>
                        </div>

                        {/* Request Note */}
                        <p className="text-slate-700 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          "{req.requestedGuidance}"
                        </p>

                        {/* Mentor Response Note (if provided) */}
                        {req.responseNote && (
                          <div className="p-2.5 bg-violet-50/60 border border-violet-100 rounded-lg text-slate-800">
                            <strong className="text-violet-900 block mb-0.5">Mentor Feedback:</strong>
                            <p className="italic">"{req.responseNote}"</p>
                          </div>
                        )}

                        {/* Session Status & Booking Actions for ACCEPTED Requests */}
                        {req.status === 'ACCEPTED' && (
                          <div className="pt-2">
                            {confirmedSession ? (
                              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                  <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                                    <span>✓</span> Confirmed Mentorship Session
                                  </span>
                                  <div className="text-slate-700 font-medium mt-0.5">
                                    {new Date(confirmedSession.startTime).toLocaleDateString(undefined, { dateStyle: 'full' })} &bull;{' '}
                                    {new Date(confirmedSession.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                                    &mdash; {new Date(confirmedSession.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Link
                                    to={`/sessions/${confirmedSession.id}`}
                                    className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm whitespace-nowrap inline-flex items-center gap-1.5 transition-colors"
                                  >
                                    <span>📹</span> Join Video Session &rarr;
                                  </Link>
                                  <Button
                                    onClick={() => {
                                      if (window.confirm('Are you sure you want to cancel this scheduled session?')) {
                                        cancelSessionMutation.mutate(confirmedSession.id);
                                      }
                                    }}
                                    variant="ghost"
                                    size="sm"
                                    className="text-rose-600 hover:text-rose-700 text-xs"
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="p-3 bg-violet-50/80 border border-violet-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                  <span className="font-bold text-violet-800">🎉 Mentorship Accepted!</span>
                                  <p className="text-slate-600 mt-0.5">
                                    Choose an open time slot from {req.mentorName} to schedule your session.
                                  </p>
                                </div>
                                <Button
                                  onClick={() => {
                                    setBookingRequest(req);
                                    setSelectedSlotId('');
                                    setBookingNotes('');
                                  }}
                                  variant="primary"
                                  size="sm"
                                  className="bg-violet-600 hover:bg-violet-700 font-bold whitespace-nowrap shadow-sm text-xs"
                                >
                                  📅 Book Mentorship Slot
                                </Button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ======================================================== */}
        {/* 4. MENTORSHIP REQUEST MODAL                              */}
        {/* ======================================================== */}
        {selectedMentor && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in duration-200">
              
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Request Mentorship Session</h3>
                  <p className="text-xs text-slate-500">
                    Connect with {selectedMentor.fullName} ({selectedMentor.headline})
                  </p>
                </div>
                <button
                  onClick={() => setSelectedMentor(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <form onSubmit={handleSubmitMentorshipRequest} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    What guidance or feedback do you need? <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={requestGuidanceText}
                    onChange={(e) => setRequestGuidanceText(e.target.value)}
                    placeholder="Describe what specific areas you would like the mentor to review (e.g. B2B SaaS pricing, MVP technical architecture, enterprise pilots)..."
                    className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Preferred Date & Time (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Additional Notes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Pitch deck link"
                      value={requestNotes}
                      onChange={(e) => setRequestNotes(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                </div>

                {mentorshipRequestMutation.isError && (
                  <Alert variant="danger" title="Submission Failed">
                    {(mentorshipRequestMutation.error as any)?.response?.data?.message || 'Failed to submit mentorship request. Please try again.'}
                  </Alert>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button
                    type="button"
                    onClick={() => setSelectedMentor(null)}
                    variant="outline"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={mentorshipRequestMutation.isPending || !requestGuidanceText.trim()}
                    className="bg-violet-600 hover:bg-violet-700"
                  >
                    {mentorshipRequestMutation.isPending ? 'Submitting...' : 'Send Request'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* 5. MENTORSHIP SESSION SLOT BOOKING MODAL                 */}
        {/* ======================================================== */}
        {bookingRequest && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in fade-in duration-200">
              <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Book Mentorship Session</h3>
                  <p className="text-xs text-slate-500">
                    Select a time window with {bookingRequest.mentorName} ({bookingRequest.mentorHeadline})
                  </p>
                </div>
                <button
                  onClick={() => setBookingRequest(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">
                    Available Meeting Slots <span className="text-rose-500">*</span>
                  </label>

                  {slotsLoading && (
                    <div className="p-6 text-center">
                      <div className="w-6 h-6 border-2 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                      <span className="text-xs text-slate-400 mt-2 block">Loading open slots...</span>
                    </div>
                  )}

                  {!slotsLoading && (availableSlotsData?.data || []).length === 0 && (
                    <div className="p-5 text-center bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                      <p className="text-xs font-semibold text-slate-700">No open time slots currently available</p>
                      <p className="text-[11px] text-slate-500">
                        The mentor hasn't published upcoming time windows yet. Please check back shortly.
                      </p>
                    </div>
                  )}

                  {!slotsLoading && (availableSlotsData?.data || []).length > 0 && (
                    <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                      {(availableSlotsData?.data || []).map((slot) => {
                        const isSelected = selectedSlotId === slot.id;
                        return (
                          <div
                            key={slot.id}
                            onClick={() => setSelectedSlotId(slot.id)}
                            className={`p-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${
                              isSelected
                                ? 'border-violet-600 bg-violet-50/80 shadow-sm'
                                : 'border-slate-200 bg-white hover:border-slate-300'
                            }`}
                          >
                            <div className="space-y-0.5">
                              <span className="font-bold text-slate-800 block">
                                {new Date(slot.startTime).toLocaleDateString(undefined, { dateStyle: 'full' })}
                              </span>
                              <span className="text-slate-500 text-[11px]">
                                {new Date(slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &mdash;{' '}
                                {new Date(slot.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <div
                              className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                isSelected ? 'border-violet-600 bg-violet-600' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Preparation Notes for Mentor (Optional):
                  </label>
                  <textarea
                    rows={2}
                    value={bookingNotes}
                    onChange={(e) => setBookingNotes(e.target.value)}
                    placeholder="Specific questions or agenda you would like to cover..."
                    className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <Button
                    type="button"
                    onClick={() => setBookingRequest(null)}
                    variant="outline"
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      if (!selectedSlotId) return;
                      bookSessionMutation.mutate({
                        requestId: bookingRequest.id,
                        slotId: selectedSlotId,
                        notes: bookingNotes,
                      });
                    }}
                    variant="primary"
                    size="sm"
                    disabled={bookSessionMutation.isPending || !selectedSlotId}
                    className="bg-violet-600 hover:bg-violet-700 font-bold"
                  >
                    {bookSessionMutation.isPending ? 'Confirming...' : 'Confirm Session Booking'}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

export default IdeaDetailsPage;
