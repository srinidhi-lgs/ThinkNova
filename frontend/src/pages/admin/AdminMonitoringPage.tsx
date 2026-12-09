import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import adminApi from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Alert } from '../../components/ui/Alert';
import type { AdminStartupIdea } from '../../types/admin';
import type { IdeaStatus } from '../../types/idea';
import type { MentorshipRequestStatus } from '../../types/mentor';
import type { MentorshipSessionStatus } from '../../types/admin';

export const AdminMonitoringPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'IDEAS' | 'REQUESTS' | 'SESSIONS'>('IDEAS');

  // Tab 1: Ideas State
  const [ideaStatusFilter, setIdeaStatusFilter] = useState<'ALL' | IdeaStatus>('ALL');
  const [ideaSearch, setIdeaSearch] = useState('');
  const [ideaPage, setIdeaPage] = useState(0);
  const [selectedIdea, setSelectedIdea] = useState<AdminStartupIdea | null>(null);

  // Tab 2: Requests State
  const [requestStatusFilter, setRequestStatusFilter] = useState<'ALL' | MentorshipRequestStatus>('ALL');
  const [requestSearch, setRequestSearch] = useState('');
  const [requestPage, setRequestPage] = useState(0);

  // Tab 3: Sessions State
  const [sessionStatusFilter, setSessionStatusFilter] = useState<'ALL' | MentorshipSessionStatus>('ALL');
  const [sessionSearch, setSessionSearch] = useState('');
  const [sessionPage, setSessionPage] = useState(0);

  // Queries
  const { data: ideasData, isLoading: ideasLoading, error: ideasError, refetch: refetchIdeas } = useQuery({
    queryKey: ['admin-monitoring-ideas', ideaStatusFilter, ideaSearch, ideaPage],
    queryFn: () =>
      adminApi.getStartupIdeas({
        status: ideaStatusFilter === 'ALL' ? undefined : ideaStatusFilter,
        search: ideaSearch.trim() || undefined,
        page: ideaPage,
        size: 10,
        sortBy: 'createdAt',
        direction: 'DESC',
      }),
    enabled: activeTab === 'IDEAS',
  });

  const { data: requestsData, isLoading: requestsLoading, error: requestsError, refetch: refetchRequests } = useQuery({
    queryKey: ['admin-monitoring-requests', requestStatusFilter, requestSearch, requestPage],
    queryFn: () =>
      adminApi.getMentorshipRequests({
        status: requestStatusFilter === 'ALL' ? undefined : requestStatusFilter,
        search: requestSearch.trim() || undefined,
        page: requestPage,
        size: 10,
        sortBy: 'createdAt',
        direction: 'DESC',
      }),
    enabled: activeTab === 'REQUESTS',
  });

  const { data: sessionsData, isLoading: sessionsLoading, error: sessionsError, refetch: refetchSessions } = useQuery({
    queryKey: ['admin-monitoring-sessions', sessionStatusFilter, sessionSearch, sessionPage],
    queryFn: () =>
      adminApi.getMentorshipSessions({
        status: sessionStatusFilter === 'ALL' ? undefined : sessionStatusFilter,
        search: sessionSearch.trim() || undefined,
        page: sessionPage,
        size: 10,
        sortBy: 'startTime',
        direction: 'DESC',
      }),
    enabled: activeTab === 'SESSIONS',
  });

  const ideasList = ideasData?.data?.content || [];
  const ideasTotalPages = ideasData?.data?.totalPages || 0;

  const requestsList = requestsData?.data?.content || [];
  const requestsTotalPages = requestsData?.data?.totalPages || 0;

  const sessionsList = sessionsData?.data?.content || [];
  const sessionsTotalPages = sessionsData?.data?.totalPages || 0;

  const getIdeaStatusBadge = (status: IdeaStatus) => {
    switch (status) {
      case 'APPROVED':
        return <Badge variant="success">APPROVED</Badge>;
      case 'SUBMITTED':
        return <Badge variant="info">SUBMITTED</Badge>;
      case 'UNDER_REVIEW':
        return <Badge variant="warning">UNDER REVIEW</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">REJECTED</Badge>;
      default:
        return <Badge variant="gray">DRAFT</Badge>;
    }
  };

  const getRequestStatusBadge = (status: MentorshipRequestStatus) => {
    switch (status) {
      case 'ACCEPTED':
        return <Badge variant="success">ACCEPTED</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">REJECTED</Badge>;
      case 'COMPLETED':
        return <Badge variant="gray">COMPLETED</Badge>;
      case 'CANCELLED':
        return <Badge variant="gray">CANCELLED</Badge>;
      default:
        return <Badge variant="warning">PENDING</Badge>;
    }
  };

  const getSessionStatusBadge = (status: MentorshipSessionStatus) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge variant="success">CONFIRMED</Badge>;
      case 'COMPLETED':
        return <Badge variant="gray">COMPLETED</Badge>;
      case 'CANCELLED':
        return <Badge variant="danger">CANCELLED</Badge>;
      default:
        return <Badge variant="warning">{status}</Badge>;
    }
  };

  return (
    <AdminLayout
      title="Startup & Mentorship Monitoring"
      subtitle="Read-only incubation oversight: track student submissions, AI evaluations, requests, and scheduled sessions"
      actions={
        <Button
          variant="outline"
          onClick={() => {
            if (activeTab === 'IDEAS') refetchIdeas();
            if (activeTab === 'REQUESTS') refetchRequests();
            if (activeTab === 'SESSIONS') refetchSessions();
          }}
          className="text-xs"
        >
          Refresh Data
        </Button>
      }
    >
      {/* Top Tab Switcher */}
      <div className="flex items-center space-x-2 border-b border-slate-200/80 pb-3">
        <button
          onClick={() => setActiveTab('IDEAS')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'IDEAS'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span>💡 Startup Ideas</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'IDEAS' ? 'bg-white/20' : 'bg-slate-100'}`}>
            {ideasData?.data?.totalElements ?? '...'}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('REQUESTS')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'REQUESTS'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span>🤝 Mentorship Requests</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'REQUESTS' ? 'bg-white/20' : 'bg-slate-100'}`}>
            {requestsData?.data?.totalElements ?? '...'}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('SESSIONS')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SESSIONS'
              ? 'bg-violet-600 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <span>📅 Booked Sessions</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'SESSIONS' ? 'bg-white/20' : 'bg-slate-100'}`}>
            {sessionsData?.data?.totalElements ?? '...'}
          </span>
        </button>
      </div>

      {/* TAB 1: STARTUP IDEAS */}
      {activeTab === 'IDEAS' && (
        <div className="space-y-4">
          {ideasError && <Alert variant="danger">Failed to load startup ideas.</Alert>}

          {/* Filters */}
          <Card className="p-4 border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-1.5 p-1 bg-slate-100/80 rounded-xl overflow-x-auto text-xs">
              {(['ALL', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'DRAFT', 'REJECTED'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setIdeaStatusFilter(s);
                    setIdeaPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    ideaStatusFilter === s
                      ? 'bg-white text-violet-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s === 'ALL' ? 'All' : s}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Search idea or student..."
                value={ideaSearch}
                onChange={(e) => {
                  setIdeaSearch(e.target.value);
                  setIdeaPage(0);
                }}
                className="text-xs py-1.5"
              />
            </div>
          </Card>

          {/* Ideas Table */}
          <Card className="overflow-hidden border-slate-200/80 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Startup Idea</th>
                    <th className="py-3 px-4">Student Founder</th>
                    <th className="py-3 px-4">Domain & Stage</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">AI Evaluation</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ideasLoading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Loading startup ideas...
                      </td>
                    </tr>
                  ) : ideasList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400">
                        No startup ideas found matching filters.
                      </td>
                    </tr>
                  ) : (
                    ideasList.map((idea) => (
                      <tr key={idea.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-900 block">{idea.title}</span>
                          <span className="text-[11px] text-slate-400 line-clamp-1">
                            {idea.shortDescription}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{idea.studentName}</span>
                          <span className="text-[11px] text-slate-400 block">{idea.studentEmail}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-medium text-slate-700 block">{idea.industry}</span>
                          <span className="text-[10px] text-slate-400 uppercase tracking-wide">
                            Stage: {idea.currentStage}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">{getIdeaStatusBadge(idea.status)}</td>
                        <td className="py-3.5 px-4">
                          {idea.hasAiEvaluation ? (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                                <span>AI Score:</span>
                                <strong>{idea.aiOverallScore}/100</strong>
                              </span>
                              {idea.aiRiskLevel && (
                                <span className="block text-[10px] text-slate-500">
                                  Risk: <strong className={idea.aiRiskLevel === 'LOW' ? 'text-emerald-600' : 'text-amber-600'}>{idea.aiRiskLevel}</strong>
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-slate-400 italic">Not evaluated</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <Button
                            variant="outline"
                            onClick={() => setSelectedIdea(idea)}
                            className="text-xs py-1 px-2.5"
                          >
                            Inspect
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {ideasTotalPages > 1 && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Page {ideaPage + 1} of {ideasTotalPages}</span>
                <div className="flex space-x-2">
                  <Button variant="outline" disabled={ideaPage === 0} onClick={() => setIdeaPage(ideaPage - 1)} className="text-xs py-1 px-2.5">
                    &larr; Prev
                  </Button>
                  <Button variant="outline" disabled={ideaPage >= ideasTotalPages - 1} onClick={() => setIdeaPage(ideaPage + 1)} className="text-xs py-1 px-2.5">
                    Next &rarr;
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 2: MENTORSHIP REQUESTS */}
      {activeTab === 'REQUESTS' && (
        <div className="space-y-4">
          {requestsError && <Alert variant="danger">Failed to load mentorship requests.</Alert>}

          <Card className="p-4 border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-1.5 p-1 bg-slate-100/80 rounded-xl overflow-x-auto text-xs">
              {(['ALL', 'PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setRequestStatusFilter(s);
                    setRequestPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    requestStatusFilter === s
                      ? 'bg-white text-violet-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s === 'ALL' ? 'All' : s}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Search request..."
                value={requestSearch}
                onChange={(e) => {
                  setRequestSearch(e.target.value);
                  setRequestPage(0);
                }}
                className="text-xs py-1.5"
              />
            </div>
          </Card>

          <Card className="overflow-hidden border-slate-200/80 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Startup Idea</th>
                    <th className="py-3 px-4">Student Founder</th>
                    <th className="py-3 px-4">Requested Mentor</th>
                    <th className="py-3 px-4">Guidance Focus</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {requestsLoading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Loading requests...
                      </td>
                    </tr>
                  ) : requestsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400">
                        No mentorship requests recorded.
                      </td>
                    </tr>
                  ) : (
                    requestsList.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{req.ideaTitle}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{req.studentName}</span>
                          <span className="text-[11px] text-slate-400 block">{req.studentEmail}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{req.mentorName}</span>
                          <span className="text-[11px] text-slate-400 block">{req.mentorCompany || req.mentorHeadline}</span>
                        </td>
                        <td className="py-3.5 px-4 max-w-xs truncate text-slate-600">
                          {req.requestedGuidance || 'General incubation mentorship'}
                        </td>
                        <td className="py-3.5 px-4">{getRequestStatusBadge(req.status)}</td>
                        <td className="py-3.5 px-4 text-[11px] text-slate-500">
                          {new Date(req.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {requestsTotalPages > 1 && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Page {requestPage + 1} of {requestsTotalPages}</span>
                <div className="flex space-x-2">
                  <Button variant="outline" disabled={requestPage === 0} onClick={() => setRequestPage(requestPage - 1)} className="text-xs py-1 px-2.5">
                    &larr; Prev
                  </Button>
                  <Button variant="outline" disabled={requestPage >= requestsTotalPages - 1} onClick={() => setRequestPage(requestPage + 1)} className="text-xs py-1 px-2.5">
                    Next &rarr;
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 3: BOOKED SESSIONS */}
      {activeTab === 'SESSIONS' && (
        <div className="space-y-4">
          {sessionsError && <Alert variant="danger">Failed to load mentorship sessions.</Alert>}

          <Card className="p-4 border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-1.5 p-1 bg-slate-100/80 rounded-xl overflow-x-auto text-xs">
              {(['ALL', 'CONFIRMED', 'COMPLETED', 'CANCELLED'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSessionStatusFilter(s);
                    setSessionPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                    sessionStatusFilter === s
                      ? 'bg-white text-violet-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {s === 'ALL' ? 'All' : s}
                </button>
              ))}
            </div>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Search session..."
                value={sessionSearch}
                onChange={(e) => {
                  setSessionSearch(e.target.value);
                  setSessionPage(0);
                }}
                className="text-xs py-1.5"
              />
            </div>
          </Card>

          <Card className="overflow-hidden border-slate-200/80 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4">Startup</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Alumni Mentor</th>
                    <th className="py-3 px-4">Scheduled Window</th>
                    <th className="py-3 px-4">Meeting URL</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessionsLoading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400">
                        Loading scheduled sessions...
                      </td>
                    </tr>
                  ) : sessionsList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-400">
                        No mentorship sessions found.
                      </td>
                    </tr>
                  ) : (
                    sessionsList.map((session) => (
                      <tr key={session.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{session.ideaTitle || 'Startup Session'}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{session.studentName}</span>
                          <span className="text-[11px] text-slate-400 block">{session.studentEmail}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-slate-800 block">{session.mentorName}</span>
                          <span className="text-[11px] text-slate-400 block">{session.mentorCompany}</span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700">
                          <span className="font-semibold block">{new Date(session.startTime).toLocaleString()}</span>
                          <span className="text-[11px] text-slate-400">
                            to {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {session.meetingLink ? (
                            <a
                              href={session.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-violet-600 hover:underline font-semibold flex items-center space-x-1"
                            >
                              <span>Meeting Link</span>
                              <span>&nearr;</span>
                            </a>
                          ) : (
                            <span className="text-slate-400 italic">No link</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">{getSessionStatusBadge(session.status)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {sessionsTotalPages > 1 && (
              <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Page {sessionPage + 1} of {sessionsTotalPages}</span>
                <div className="flex space-x-2">
                  <Button variant="outline" disabled={sessionPage === 0} onClick={() => setSessionPage(sessionPage - 1)} className="text-xs py-1 px-2.5">
                    &larr; Prev
                  </Button>
                  <Button variant="outline" disabled={sessionPage >= sessionsTotalPages - 1} onClick={() => setSessionPage(sessionPage + 1)} className="text-xs py-1 px-2.5">
                    Next &rarr;
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Idea Inspection Modal */}
      {selectedIdea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedIdea.title}</h3>
                <p className="text-xs text-slate-500">
                  By {selectedIdea.studentName} &bull; {selectedIdea.industry} &bull; Stage: {selectedIdea.currentStage}
                </p>
              </div>
              <button
                onClick={() => setSelectedIdea(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-slate-700">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Short Description
                </span>
                <p className="font-medium text-slate-800 mt-1">{selectedIdea.shortDescription}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Problem Statement
                </span>
                <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-1 leading-relaxed whitespace-pre-wrap">
                  {selectedIdea.problemStatement}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Proposed Solution
                </span>
                <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 mt-1 leading-relaxed whitespace-pre-wrap">
                  {selectedIdea.proposedSolution}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Target Audience
                </span>
                <p className="mt-1 font-medium text-slate-800">{selectedIdea.targetAudience}</p>
              </div>

              {/* AI Evaluation Section */}
              {selectedIdea.hasAiEvaluation ? (
                <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-violet-900">
                      🤖 AI Startup Idea Evaluation Report
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-extrabold text-xs">
                      Overall: {selectedIdea.aiOverallScore}/100
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white p-2 rounded-lg border border-violet-100">
                      <span className="text-[10px] text-slate-500 block">Market Demand</span>
                      <span className="text-sm font-bold text-slate-900">{selectedIdea.aiMarketScore}/100</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-violet-100">
                      <span className="text-[10px] text-slate-500 block">Innovation</span>
                      <span className="text-sm font-bold text-slate-900">{selectedIdea.aiInnovationScore}/100</span>
                    </div>
                    <div className="bg-white p-2 rounded-lg border border-violet-100">
                      <span className="text-[10px] text-slate-500 block">Feasibility</span>
                      <span className="text-sm font-bold text-slate-900">{selectedIdea.aiFeasibilityScore}/100</span>
                    </div>
                  </div>

                  {selectedIdea.aiSummary && (
                    <div>
                      <span className="text-[10px] font-bold text-violet-700 uppercase tracking-wider block mb-1">
                        AI Executive Summary
                      </span>
                      <p className="text-slate-700 leading-relaxed bg-white/80 p-2.5 rounded-lg border border-violet-100">
                        {selectedIdea.aiSummary}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center text-slate-400">
                  This startup idea has not yet undergone AI evaluation.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
              <Button variant="outline" onClick={() => setSelectedIdea(null)} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminMonitoringPage;
