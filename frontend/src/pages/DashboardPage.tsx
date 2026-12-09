import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import type { StartupIdea, ApiResponse, PaginatedResponse } from '../types/idea';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../contexts/AuthContext';

/**
 * DashboardPage: Student Landing Panel showing top statistics, recent ideas, and quick actions.
 */
export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  React.useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/admin', { replace: true });
    }
  }, [user, navigate]);

  // Fetch all user ideas to calculate stats dynamically
  const { data, isLoading, error } = useQuery<ApiResponse<PaginatedResponse<StartupIdea>>>({
    queryKey: ['my-dashboard-ideas'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<PaginatedResponse<StartupIdea>>>('/ideas', {
        params: { page: 0, size: 100, sortBy: 'createdAt', direction: 'DESC' },
      });
      return res.data;
    },
  });

  const ideasList = data?.data?.content || [];

  // Calculate Statistics
  const totalIdeas = ideasList.length;
  const draftIdeas = ideasList.filter((idea) => idea.status === 'DRAFT').length;
  const submittedIdeas = ideasList.filter((idea) => idea.status === 'SUBMITTED').length;
  const approvedIdeas = ideasList.filter((idea) => idea.status === 'APPROVED').length;

  // Get top 3 recent ideas
  const recentIdeas = ideasList.slice(0, 3);

  const getStatusVariant = (s: string) => {
    switch (s) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      case 'UNDER_REVIEW': return 'warning';
      case 'SUBMITTED': return 'info';
      default: return 'gray';
    }
  };

  const handlePlaceholderAction = (featureName: string) => {
    alert(`${featureName} is a placeholder and will be fully integrated in the next module release.`);
  };

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-8 w-full flex-grow space-y-8">

        {/* Banner Welcome Header */}
        <div className="relative p-8 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white shadow-lg overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full blur-2xl transform translate-x-20 -translate-y-20"></div>
          <div className="relative z-10 space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Innovative Hub</h1>
            <p className="text-violet-100 text-sm max-w-lg leading-relaxed font-medium">
              Create drafts, validate metrics, request mentorship reviews, and launch your entrepreneurship projects.
            </p>
          </div>
        </div>

        {/* Loading Skeletons */}
        {isLoading && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-24 rounded-xl" />
              ))}
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <Skeleton className="h-6 w-32 rounded" />
                {[1, 2].map((n) => (
                  <Skeleton key={n} className="h-20 rounded-xl" />
                ))}
              </div>
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <Alert variant="danger">
            Failed to retrieve dashboard analytics. Please check backend connection.
          </Alert>
        )}

        {!isLoading && !error && (
          <div className="space-y-8">

            {/* Grid 1: Stats cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <Card className="p-4 flex flex-col justify-between border-slate-200/60 shadow-sm bg-white hover:border-violet-300 hover:shadow-lg transition-all duration-300">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Ideas</span>
                <span className="text-3xl font-bold text-slate-800 mt-2">{totalIdeas}</span>
              </Card>

              <Card className="p-4 flex flex-col justify-between border-slate-200/60 shadow-sm bg-white hover:border-violet-300 hover:shadow-lg transition-all duration-300">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Drafts</span>
                <span className="text-3xl font-bold text-slate-800 mt-2">{draftIdeas}</span>
              </Card>

              <Card className="p-4 flex flex-col justify-between border-slate-200/60 shadow-sm bg-white hover:border-violet-300 hover:shadow-lg transition-all duration-300">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Submitted</span>
                <span className="text-3xl font-bold text-violet-600 mt-2">{submittedIdeas}</span>
              </Card>

              <Card className="p-4 flex flex-col justify-between border-slate-200/60 shadow-sm bg-white hover:border-violet-300 hover:shadow-lg transition-all duration-300">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Approved</span>
                <span className="text-3xl font-bold text-emerald-600 mt-2">{approvedIdeas}</span>
              </Card>

            </div>

            {/* Grid 2: Core Details + Sidebar */}
            <div className="grid md:grid-cols-3 gap-6">

              {/* Left Column: Recent Ideas */}
              <div className="md:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Recent Ideas</h3>
                  <Link to="/ideas" className="text-xs font-semibold text-violet-600 hover:text-violet-700">
                    View all &rarr;
                  </Link>
                </div>

                {recentIdeas.length === 0 ? (
                  <Card className="p-8 text-center text-slate-400 text-xs border-dashed border-2">
                    No startup ideas found. Start by submitting a new idea draft!
                  </Card>
                ) : (
                  <div className="space-y-4">
                    {recentIdeas.map((idea) => (
                      <Card
                        key={idea.id}
                        hoverEffect={true}
                        onClick={() => navigate(`/ideas/${idea.id}`)}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:border-violet-300 hover:shadow-lg transition-all duration-300"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-bold text-slate-800 text-sm group-hover:text-violet-700 leading-tight">
                              {idea.title}
                            </h4>
                            <Badge variant={getStatusVariant(idea.status)}>
                              {idea.status}
                            </Badge>
                          </div>
                          <div className="flex items-center space-x-2 text-[11px] text-slate-400 font-medium">
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-semibold">{idea.category.name}</span>
                            <span>&bull;</span>
                            <span>Stage: {idea.currentStage}</span>
                            <span>&bull;</span>
                            <span>Updated: {new Date(idea.updatedAt || idea.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <Button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/ideas/${idea.id}`);
                          }}
                          variant="outline"
                          size="sm"
                          className="self-start sm:self-auto"
                        >
                          View Details
                        </Button>
                      </Card>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Sidebar Quick Actions */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Quick Actions</h3>

                <Card className="p-6 space-y-3 bg-white">

                  <Link to="/ideas/create" className="block w-full">
                    <Button variant="primary" className="w-full text-xs font-semibold py-2">
                      💡 Create New Idea
                    </Button>
                  </Link>

                  <Link to="/ideas" className="block w-full">
                    <Button variant="outline" className="w-full text-xs font-semibold py-2">
                      📂 View My Ideas List
                    </Button>
                  </Link>

                  <button
                    onClick={() => handlePlaceholderAction('Find Mentors')}
                    className="w-full inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-600 text-xs py-2 shadow-sm"
                  >
                    🤝 Find Mentors Review
                  </button>

                  <button
                    onClick={() => handlePlaceholderAction('Progress Tracker')}
                    className="w-full inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-600 text-xs py-2 shadow-sm"
                  >
                    📈 Progress Roadmaps
                  </button>

                </Card>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 py-6 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ThinkNova Incubation Dashboard. Notion-designed layout.
        </div>
      </footer>
    </div>
  );
};
export default DashboardPage;
