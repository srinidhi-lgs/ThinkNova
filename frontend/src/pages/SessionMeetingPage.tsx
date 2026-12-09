import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../api/axiosInstance';
import type { ApiResponse } from '../types/idea';
import type { MentorshipSession } from '../types/mentor';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';

export const SessionMeetingPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Retrieve authenticated user from localStorage for display name and role routing
  const storedUserJson = localStorage.getItem('user');
  const currentUser = storedUserJson ? JSON.parse(storedUserJson) : null;
  const currentUserName = currentUser
    ? `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || currentUser.fullName || 'Participant'
    : 'Participant';

  // Fetch session details by sessionId with security participant check on backend
  const {
    data: sessionData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ApiResponse<MentorshipSession>>({
    queryKey: ['session-meeting', sessionId],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<MentorshipSession>>(`/mentors/sessions/${sessionId}`);
      return res.data;
    },
    enabled: Boolean(sessionId),
    retry: 1,
  });

  const session = sessionData?.data;

  // Format date/time
  const formatLocalDateTime = (isoString?: string) => {
    if (!isoString) return 'Not scheduled';
    try {
      const d = new Date(isoString);
      return d.toLocaleString(undefined, {
        dateStyle: 'full',
        timeStyle: 'short',
      });
    } catch {
      return isoString;
    }
  };

  const handleCopyLink = () => {
    if (!session?.meetingLink) return;
    navigator.clipboard.writeText(session.meetingLink);
    setCopyFeedback('Meeting link copied to clipboard!');
    setTimeout(() => setCopyFeedback(null), 3000);
  };

  // Determine back route based on user role and session data
  const handleReturnNavigation = () => {
    if (session?.ideaId && currentUser?.role === 'STUDENT') {
      navigate(`/ideas/${session.ideaId}`);
    } else if (currentUser?.role === 'ALUMNI') {
      navigate('/mentor/dashboard');
    } else {
      navigate('/ideas');
    }
  };

  // Extract clean room name for Jitsi Meet WebRTC provider
  const getJitsiRoomUrl = () => {
    if (!session) return '';
    let roomName = `thinknova-session-${session.id.substring(0, 8)}`;
    if (session.meetingLink && session.meetingLink.includes('meet.jit.si/')) {
      const parts = session.meetingLink.split('meet.jit.si/');
      if (parts[1]) {
        roomName = parts[1].replace(/[^a-zA-Z0-9_-]/g, '');
      }
    }
    // Encode display name and configure interface options
    const encodedName = encodeURIComponent(currentUserName);
    return `https://meet.jit.si/${roomName}#userInfo.displayName="${encodedName}"&config.prejoinPageEnabled=true`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Loading State */}
        {isLoading && (
          <div className="py-24 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-800">Connecting to Mentorship Meeting Room...</h2>
              <p className="text-xs text-slate-500">Verifying session participant credentials and meeting configuration</p>
            </div>
          </div>
        )}

        {/* Error / Unauthorized State */}
        {isError && (
          <Card className="max-w-xl mx-auto p-8 text-center bg-white border border-rose-200 rounded-2xl shadow-sm space-y-4 mt-12">
            <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center text-2xl mx-auto shadow-inner">
              🔒
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900">Unable to Join Session</h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                {(error as any)?.response?.data?.message ||
                  'The requested session does not exist, has expired, or you do not have permission to join.'}
              </p>
            </div>
            <div className="pt-2 flex justify-center gap-3">
              <Button onClick={() => refetch()} variant="outline" size="sm">
                Try Again
              </Button>
              <Button onClick={() => navigate('/ideas')} variant="primary" size="sm" className="bg-violet-600 hover:bg-violet-700">
                Return to Dashboard
              </Button>
            </div>
          </Card>
        )}

        {/* Loaded Session */}
        {session && (
          <>
            {/* Breadcrumb & Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <button onClick={handleReturnNavigation} className="hover:text-violet-600 transition-colors font-medium">
                    &larr; Back to {currentUser?.role === 'ALUMNI' ? 'Mentor Dashboard' : 'Startup Idea'}
                  </button>
                  <span>&bull;</span>
                  <span className="text-slate-400">Session ID: {session.id.substring(0, 8)}...</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    {session.ideaTitle || 'Mentorship Meeting'}
                  </h1>
                  {session.ideaCategory && <Badge variant="primary">{session.ideaCategory}</Badge>}
                  <Badge
                    variant={
                      session.status === 'CONFIRMED'
                        ? 'success'
                        : session.status === 'CANCELLED'
                        ? 'danger'
                        : 'info'
                    }
                  >
                    {session.status}
                  </Badge>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {session.meetingLink && (
                  <Button
                    onClick={handleCopyLink}
                    variant="outline"
                    size="sm"
                    className="text-xs border-slate-300 hover:bg-slate-100"
                  >
                    <span>📋</span> {copyFeedback || 'Copy Meeting Link'}
                  </Button>
                )}

                {session.meetingLink && session.status === 'CONFIRMED' && (
                  <a
                    href={session.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-all"
                  >
                    <span>↗</span> Open in New Window
                  </a>
                )}
              </div>
            </div>

            {/* Session Info Header Card */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-violet-100 shadow-sm">
              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Student Founder
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 font-bold flex items-center justify-center text-xs">
                    {session.studentName ? session.studentName.charAt(0) : 'S'}
                  </div>
                  <div>
                    <strong className="text-xs font-bold text-slate-800 block">{session.studentName}</strong>
                    <span className="text-[11px] text-slate-500">{session.studentEmail}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Alumni Mentor
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-xs">
                    {session.mentorName ? session.mentorName.charAt(0) : 'M'}
                  </div>
                  <div>
                    <strong className="text-xs font-bold text-slate-800 block">{session.mentorName}</strong>
                    <span className="text-[11px] text-slate-500 truncate block max-w-xs">
                      {session.mentorHeadline || session.mentorCompany || 'Alumni Advisor'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Scheduled Time Window
                </span>
                <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <span>📅</span> {formatLocalDateTime(session.startTime)}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <span>⏰</span> Ends at: {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            {/* Cancelled Banner */}
            {session.status === 'CANCELLED' && (
              <Alert variant="danger" title="Mentorship Session Cancelled">
                This session was cancelled and is no longer active.
                {session.cancellationReason && (
                  <span className="block mt-1 font-medium">Reason: {session.cancellationReason}</span>
                )}
              </Alert>
            )}

            {/* Video Conference Room (when CONFIRMED) */}
            {session.status === 'CONFIRMED' && (
              <div className="space-y-4">
                <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800 aspect-video w-full max-h-[75vh] flex flex-col relative">
                  {/* Embedded Jitsi Meet WebRTC Video Room */}
                  <iframe
                    title="ThinkNova Mentorship Video Session"
                    src={getJitsiRoomUrl()}
                    allow="camera; microphone; fullscreen; display-capture; autoplay; clipboard-write"
                    className="w-full h-full border-0 rounded-2xl flex-1 bg-slate-950"
                  />
                </div>

                {/* Helpful Guidelines Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-base">💡</span>
                    <span>
                      <strong>Meeting Tips:</strong> Allow microphone and camera access when prompted. You can share your screen, pitch deck, or financial models using the controls at the bottom of the video window.
                    </span>
                  </div>
                  <Button
                    onClick={handleReturnNavigation}
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap text-xs border-slate-200"
                  >
                    Leave Meeting Room
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default SessionMeetingPage;
