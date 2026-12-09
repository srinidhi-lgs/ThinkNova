import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import type { StartupIdea, IdeaStatus, PaginatedResponse, ApiResponse } from '../types/idea';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { Alert } from '../components/ui/Alert';

/**
 * MyIdeasPage: Refactored clean light dashboard view of user's startup ideas.
 * Embeds custom search filters, pagination control bars, and card list transitions.
 */
export const MyIdeasPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState<string>('');
  const [status, setStatus] = useState<string>('ALL');
  const [page, setPage] = useState<number>(0);

  // Fetch Ideas
  const { data, isLoading, error } = useQuery<ApiResponse<PaginatedResponse<StartupIdea>>>({
    queryKey: ['my-ideas', search, status, page],
    queryFn: async () => {
      const params: Record<string, any> = {
        page,
        size: 6,
        sortBy: 'createdAt',
        direction: 'DESC',
      };
      if (search.trim()) params.search = search.trim();
      if (status !== 'ALL') params.status = status;

      const res = await axiosInstance.get<ApiResponse<PaginatedResponse<StartupIdea>>>('/ideas', { params });
      return res.data;
    },
  });

  // Submit mutation
  const submitMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await axiosInstance.post<ApiResponse<StartupIdea>>(`/ideas/${id}/submit`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-ideas'] });
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await axiosInstance.delete(`/ideas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-ideas'] });
    },
  });

  const handleSubmit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm('Are you sure you want to submit this idea? This will lock it for review.')) {
      submitMutation.mutate(id);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (window.confirm('Are you sure you want to delete this draft idea?')) {
      deleteMutation.mutate(id);
    }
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

  const paginatedData = data?.data;

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-10 w-full flex-grow space-y-8">
        
        {/* Top Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workspace</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage and scale your incubation startup ideas</p>
          </div>
          <Link to="/ideas/create">
            <Button variant="primary" size="sm">
              + Create Idea
            </Button>
          </Link>
        </div>

        {/* Filters Controls Panel */}
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <input
              type="text"
              placeholder="Search by keywords or title..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm placeholder-slate-400 shadow-sm transition-all"
            />
          </div>

          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-700 text-sm shadow-sm cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        {/* Loaders */}
        {isLoading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 shadow-sm">
                <div className="flex justify-between">
                  <Skeleton className="w-16 h-5 rounded-full" />
                  <Skeleton className="w-16 h-5 rounded-full" />
                </div>
                <Skeleton className="w-3/4 h-6 rounded" />
                <Skeleton className="w-full h-12 rounded" />
                <div className="pt-4 border-t border-slate-100 flex justify-between">
                  <Skeleton className="w-20 h-4" />
                  <Skeleton className="w-16 h-6 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Errors */}
        {error && (
          <Alert variant="danger">
            Failed to retrieve ideas workspace data. Please verify your connection status.
          </Alert>
        )}

        {/* Card Grid Content */}
        {!isLoading && !error && (
          <>
            {paginatedData?.empty ? (
              <div className="py-16 text-center bg-white border border-slate-200/80 rounded-2xl p-8 space-y-4 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto text-xl text-slate-400">
                  💡
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800 text-sm">No ideas drafted yet</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                    Create and publish your first business concept to initiate AI roadmap analysis and mentorship processes.
                  </p>
                </div>
                <Link to="/ideas/create" className="inline-block">
                  <Button variant="outline" size="sm">
                    Draft First Idea
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paginatedData?.content.map((idea) => (
                  <Card
                    key={idea.id}
                    hoverEffect={true}
                    onClick={() => navigate(`/ideas/${idea.id}`)}
                    className="flex flex-col justify-between cursor-pointer group hover:border-violet-300 hover:shadow-lg transition-all duration-300"
                  >
                    <div className="space-y-4">
                      {/* Meta Tags */}
                      <div className="flex items-center justify-between">
                        <Badge variant="primary">
                          {idea.category.name}
                        </Badge>
                        <Badge variant={getStatusVariant(idea.status)}>
                          {idea.status}
                        </Badge>
                      </div>

                      {/* Content */}
                      <div className="space-y-1.5">
                        <h3 className="font-semibold text-slate-900 group-hover:text-violet-600 transition-colors text-base leading-tight">
                          {idea.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                          {idea.shortDescription}
                        </p>
                      </div>
                    </div>

                    {/* Footer / Actions */}
                    <div className="mt-6 pt-3.5 border-t border-slate-100/80 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        Stage: <strong className="text-slate-700 font-semibold">{idea.currentStage}</strong>
                      </span>

                      {/* Actions */}
                      <div className="flex items-center space-x-1.5">
                        {idea.status === 'DRAFT' ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/ideas/${idea.id}/edit`);
                              }}
                              className="p-1 rounded-md hover:bg-slate-100 text-slate-600 transition-all font-medium"
                              title="Edit Idea"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={(e) => handleDelete(idea.id, e)}
                              className="p-1 rounded-md hover:bg-red-50 text-red-500 transition-all font-medium"
                              title="Delete Idea"
                            >
                              🗑️
                            </button>
                            <button
                              onClick={(e) => handleSubmit(idea.id, e)}
                              className="px-2.5 py-1 rounded bg-violet-600 hover:bg-violet-700 text-white font-semibold text-[10px] uppercase tracking-wide transition-all shadow-sm active:scale-95"
                            >
                              Submit
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-full">
                            Locked
                          </span>
                        )}
                      </div>
                    </div>

                  </Card>
                ))}
              </div>
            )}

            {/* Pagination Controls */}
            {paginatedData && paginatedData.totalPages > 1 && (
              <div className="flex items-center justify-center space-x-3 mt-8 pt-4 border-t border-slate-200/40">
                <Button
                  disabled={page === 0}
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  variant="outline"
                  size="sm"
                >
                  Previous
                </Button>
                <span className="text-xs text-slate-500">
                  Page {page + 1} of {paginatedData.totalPages}
                </span>
                <Button
                  disabled={page + 1 >= paginatedData.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  variant="outline"
                  size="sm"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/60 py-6 bg-white">
        <div className="max-w-6xl mx-auto px-6 text-center text-xs text-slate-400">
          &copy; {new Date().getFullYear()} ThinkNova Incubation. Notion-designed minimal startup platform.
        </div>
      </footer>
    </div>
  );
};
export default MyIdeasPage;
