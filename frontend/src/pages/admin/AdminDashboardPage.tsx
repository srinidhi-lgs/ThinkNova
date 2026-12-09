import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { Alert } from '../../components/ui/Alert';

export const AdminDashboardPage: React.FC = () => {
  const {
    data: statsData,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['admin-overview-stats'],
    queryFn: () => adminApi.getOverview(),
  });

  const { data: verificationsData, isLoading: verificationsLoading } = useQuery({
    queryKey: ['admin-pending-verifications-preview'],
    queryFn: () => adminApi.getAlumniVerifications('PENDING'),
  });

  const { data: ideasData, isLoading: ideasLoading } = useQuery({
    queryKey: ['admin-recent-ideas-preview'],
    queryFn: () => adminApi.getStartupIdeas({ page: 0, size: 5, sortBy: 'createdAt', direction: 'DESC' }),
  });

  const stats = statsData?.data;
  const pendingAlumni = verificationsData?.data || [];
  const recentIdeas = ideasData?.data?.content || [];

  return (
    <AdminLayout
      title="Platform Overview"
      subtitle="Real-time telemetry, student startup pipeline, and alumni mentorship activity"
      actions={
        <Button
          variant="outline"
          onClick={() => refetchStats()}
          className="text-xs flex items-center space-x-1.5"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Refresh Metrics</span>
        </Button>
      }
    >
      {statsError && (
        <Alert variant="danger">
          Failed to load real-time platform statistics. Please check your network connection or backend services.
        </Alert>
      )}

      {/* Top 4 Primary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Users */}
        <Card className="p-5 border-slate-200/80 hover:shadow-md hover:border-violet-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Platform Users
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
              👥
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 my-2" />
          ) : (
            <div className="mt-2">
              <div className="text-2xl font-extrabold text-slate-900">
                {(stats?.totalStudents || 0) + (stats?.totalAlumni || 0)}
              </div>
              <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-500">
                <span>🎓 <strong>{stats?.totalStudents || 0}</strong> Students</span>
                <span>•</span>
                <span>💼 <strong>{stats?.totalAlumni || 0}</strong> Alumni</span>
              </div>
            </div>
          )}
        </Card>

        {/* Card 2: Alumni Verification Alert */}
        <Card
          className={`p-5 transition-all ${
            (stats?.pendingAlumniVerifications || 0) > 0
              ? 'border-amber-300 bg-amber-50/30 hover:border-amber-400 shadow-sm'
              : 'border-slate-200/80 hover:shadow-md hover:border-violet-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Alumni Verification
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                (stats?.pendingAlumniVerifications || 0) > 0
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              🛡️
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 my-2" />
          ) : (
            <div className="mt-2">
              <div className="flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-slate-900">
                  {stats?.pendingAlumniVerifications || 0}
                </span>
                <span className="text-xs font-semibold text-amber-700">Pending Review</span>
              </div>
              <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-500">
                <span className="text-emerald-700 font-medium">✓ {stats?.verifiedAlumni || 0} Verified</span>
                <span>•</span>
                <span className="text-rose-600 font-medium">✕ {stats?.rejectedAlumni || 0} Rejected</span>
              </div>
            </div>
          )}
        </Card>

        {/* Card 3: Startup Pipeline */}
        <Card className="p-5 border-slate-200/80 hover:shadow-md hover:border-violet-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Startup Ideas & AI
            </span>
            <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center font-bold text-xs">
              💡
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 my-2" />
          ) : (
            <div className="mt-2">
              <div className="text-2xl font-extrabold text-slate-900">
                {stats?.totalStartupIdeas || 0}
              </div>
              <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-500">
                <span>🤖 <strong>{stats?.totalAiEvaluations || 0}</strong> Evaluated</span>
                <span>•</span>
                <span>🚀 <strong>{stats?.submittedIdeas || 0}</strong> Active</span>
              </div>
            </div>
          )}
        </Card>

        {/* Card 4: Mentorship Engagements */}
        <Card className="p-5 border-slate-200/80 hover:shadow-md hover:border-violet-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Mentorship Hub
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs">
              🤝
            </div>
          </div>
          {statsLoading ? (
            <Skeleton className="h-8 w-24 my-2" />
          ) : (
            <div className="mt-2">
              <div className="text-2xl font-extrabold text-slate-900">
                {stats?.totalMentorshipRequests || 0}
              </div>
              <div className="flex items-center space-x-3 mt-1.5 text-xs text-slate-500">
                <span>📅 <strong>{stats?.totalBookedSessions || 0}</strong> Sessions</span>
                <span>•</span>
                <span>⏳ <strong>{stats?.pendingRequests || 0}</strong> Pending</span>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Quick Action Navigation Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-semibold text-slate-700">
            Incubation Platform Status: <strong>Operational</strong> (PostgreSQL Connected)
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <Link to="/admin/verifications">
            <Button variant="primary" className="text-xs py-1.5 px-3">
              🛡️ Review Verifications ({stats?.pendingAlumniVerifications || 0})
            </Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="outline" className="text-xs py-1.5 px-3">
              👥 User Directory
            </Button>
          </Link>
          <Link to="/admin/monitoring">
            <Button variant="outline" className="text-xs py-1.5 px-3">
              🚀 Monitoring Center
            </Button>
          </Link>
        </div>
      </div>

      {/* Dual Preview Sections: Pending Verifications & Recent Startup Ideas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Pending Verifications Review Queue */}
        <Card className="p-5 border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Pending Alumni Verifications</h3>
                <p className="text-[11px] text-slate-500">
                  New alumni requiring credential review before appearing in mentor matching
                </p>
              </div>
              <Link
                to="/admin/verifications"
                className="text-xs font-semibold text-violet-600 hover:text-violet-800"
              >
                View All &rarr;
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {verificationsLoading ? (
                <div className="py-6 space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : pendingAlumni.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  <div className="text-2xl mb-1">🎉</div>
                  <p className="text-xs font-medium">All caught up! No pending alumni profiles to verify.</p>
                </div>
              ) : (
                pendingAlumni.slice(0, 4).map((alumni) => (
                  <div key={alumni.id} className="py-3 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-xs">
                        {alumni.firstName.charAt(0)}
                        {alumni.lastName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {alumni.firstName} {alumni.lastName}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {alumni.jobTitle || 'Alumni'} at {alumni.company} &bull; {alumni.industryDomain}
                        </p>
                      </div>
                    </div>
                    <Link to={`/admin/verifications?id=${alumni.id}`}>
                      <Button variant="outline" className="text-[11px] py-1 px-2.5">
                        Review
                      </Button>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <Link
              to="/admin/verifications"
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Browse all alumni verification records &rarr;
            </Link>
          </div>
        </Card>

        {/* Right Column: Recent Startup Ideas & Evaluation Status */}
        <Card className="p-5 border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Recent Startup Ideas</h3>
                <p className="text-[11px] text-slate-500">
                  Student founder submissions and AI evaluation readiness
                </p>
              </div>
              <Link
                to="/admin/monitoring"
                className="text-xs font-semibold text-violet-600 hover:text-violet-800"
              >
                View Pipeline &rarr;
              </Link>
            </div>

            <div className="mt-3 divide-y divide-slate-100">
              {ideasLoading ? (
                <div className="py-6 space-y-3">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : recentIdeas.length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  <p className="text-xs font-medium">No startup ideas submitted yet.</p>
                </div>
              ) : (
                recentIdeas.map((idea) => (
                  <div key={idea.id} className="py-3 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <p className="text-xs font-bold text-slate-900">{idea.title}</p>
                        <Badge
                          variant={
                            idea.status === 'APPROVED'
                              ? 'success'
                              : idea.status === 'SUBMITTED'
                              ? 'info'
                              : 'gray'
                          }
                          className="text-[10px] py-0 px-1.5"
                        >
                          {idea.status}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Founder: <strong>{idea.studentName}</strong> &bull; {idea.industry}
                      </p>
                    </div>

                    <div>
                      {idea.hasAiEvaluation ? (
                        <div className="text-right">
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                            <span>Score:</span>
                            <span className="text-xs">{idea.aiOverallScore}/100</span>
                          </span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-medium italic">
                          No AI evaluation
                        </span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-center">
            <Link
              to="/admin/monitoring"
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Inspect all startup ideas and AI score breakdown &rarr;
            </Link>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboardPage;
