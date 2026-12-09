import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import adminApi from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Alert } from '../../components/ui/Alert';
import type { RoleType } from '../../types/auth';
import type { AdminUser } from '../../types/admin';
import { useAuth } from '../../contexts/AuthContext';

export const AdminUsersPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { user: currentAdmin } = useAuth();

  const [roleFilter, setRoleFilter] = useState<'ALL' | RoleType>('ALL');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 10;

  // Selected user for activation/deactivation confirm modal
  const [userToToggle, setUserToToggle] = useState<AdminUser | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // User details view modal
  const [viewingUser, setViewingUser] = useState<AdminUser | null>(null);

  // Query
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-users-list', roleFilter, activeFilter, searchQuery, page],
    queryFn: () =>
      adminApi.getUsers({
        role: roleFilter === 'ALL' ? undefined : roleFilter,
        active: activeFilter === 'ALL' ? undefined : activeFilter === 'ACTIVE',
        search: searchQuery.trim() || undefined,
        page,
        size: pageSize,
        sortBy: 'createdAt',
        direction: 'DESC',
      }),
  });

  const usersPage = data?.data;
  const usersList = usersPage?.content || [];
  const totalPages = usersPage?.totalPages || 0;
  const totalElements = usersPage?.totalElements || 0;

  // Status Mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ userId, active }: { userId: string; active: boolean }) => {
      return adminApi.updateUserStatus(userId, active);
    },
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin-users-list'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-stats'] });
      setActionSuccess(
        `User ${userToToggle?.firstName} ${userToToggle?.lastName} account successfully ${
          vars.active ? 'activated' : 'deactivated'
        }.`
      );
      setUserToToggle(null);
    },
    onError: (err: any) => {
      setActionError(err.message || 'Failed to update user account status.');
      setUserToToggle(null);
    },
  });

  const handleConfirmToggle = () => {
    if (!userToToggle) return;
    toggleStatusMutation.mutate({
      userId: userToToggle.id,
      active: !userToToggle.active,
    });
  };

  const getRoleBadge = (role: RoleType) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-indigo-50 text-indigo-700 border border-indigo-200">
            ADMIN
          </span>
        );
      case 'ALUMNI':
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-violet-50 text-violet-700 border border-violet-200">
            ALUMNI
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">
            STUDENT
          </span>
        );
    }
  };

  return (
    <AdminLayout
      title="Student & Alumni Management"
      subtitle="Searchable platform directory, role metadata, and account access management"
      actions={
        <Button variant="outline" onClick={() => refetch()} className="text-xs">
          Refresh Directory
        </Button>
      }
    >
      {actionSuccess && (
        <div className="relative">
          <Alert variant="success">{actionSuccess}</Alert>
          <button
            onClick={() => setActionSuccess(null)}
            className="absolute right-3 top-3 text-emerald-800 hover:text-emerald-950 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {actionError && (
        <div className="relative">
          <Alert variant="danger">{actionError}</Alert>
          <button
            onClick={() => setActionError(null)}
            className="absolute right-3 top-3 text-red-800 hover:text-red-950 text-xs font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {error && (
        <Alert variant="danger">
          Failed to load platform users. Please check backend connection.
        </Alert>
      )}

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Role Tabs */}
          <div className="flex items-center space-x-1 p-1 bg-slate-100/80 rounded-xl overflow-x-auto text-xs">
            {(['ALL', 'STUDENT', 'ALUMNI'] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRoleFilter(r);
                  setPage(0);
                }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  roleFilter === r
                    ? 'bg-white text-violet-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === 'ALL' ? 'All Roles' : r === 'STUDENT' ? '🎓 Students' : '💼 Alumni Mentors'}
              </button>
            ))}
          </div>

          {/* Active status filter & Search Input */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5">
            <select
              value={activeFilter}
              onChange={(e) => {
                setActiveFilter(e.target.value as any);
                setPage(0);
              }}
              className="text-xs py-1.5 px-3 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active Accounts</option>
              <option value="INACTIVE">Deactivated Accounts</option>
            </select>

            <div className="w-full sm:w-64">
              <Input
                placeholder="Search by name, email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(0);
                }}
                className="text-xs py-1.5"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden border-slate-200/80 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Profile & Progress</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Joined Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <div className="w-8 h-8 border-3 border-violet-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <span className="text-xs text-slate-400">Loading user accounts...</span>
                  </td>
                </tr>
              ) : usersList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-400">
                    <p className="text-sm font-semibold">No platform users found</p>
                    <p className="text-xs text-slate-500 mt-1">Try adjusting your role or search filters.</p>
                  </td>
                </tr>
              ) : (
                usersList.map((user) => {
                  const isCurrentAdmin = currentAdmin?.id === user.id;

                  return (
                    <tr key={user.id} className="hover:bg-slate-50/60 transition-colors">
                      {/* User Cell */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                            {user.firstName.charAt(0)}
                            {user.lastName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">
                              {user.firstName} {user.lastName}
                              {isCurrentAdmin && (
                                <span className="ml-1.5 text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-normal">
                                  You
                                </span>
                              )}
                            </span>
                            <span className="text-[11px] text-slate-400 block">{user.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Role Cell */}
                      <td className="py-3.5 px-4">{getRoleBadge(user.role)}</td>

                      {/* Profile & Progress Metadata */}
                      <td className="py-3.5 px-4">
                        {user.role === 'STUDENT' ? (
                          <div className="text-[11px] text-slate-600">
                            <span>💡 Startup Ideas: <strong>{user.ideasCount ?? 0}</strong></span>
                          </div>
                        ) : user.role === 'ALUMNI' ? (
                          <div className="space-y-0.5">
                            <span className="text-[11px] font-semibold text-slate-700 block">
                              {user.company || 'Alumni'} {user.jobTitle ? `• ${user.jobTitle}` : ''}
                            </span>
                            <div>
                              {user.verificationStatus === 'VERIFIED' ? (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                                  ✓ Verified
                                </span>
                              ) : user.verificationStatus === 'REJECTED' ? (
                                <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-1.5 py-0.2 rounded border border-rose-200">
                                  ✕ Rejected
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                  ⏳ Pending
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">System Administrator</span>
                        )}
                      </td>

                      {/* Account Status Cell */}
                      <td className="py-3.5 px-4">
                        {user.active ? (
                          <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            <span>Deactivated</span>
                          </span>
                        )}
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-[11px] text-slate-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center space-x-2">
                          <button
                            onClick={() => setViewingUser(user)}
                            className="text-xs text-violet-600 hover:text-violet-800 font-semibold px-2 py-1 rounded hover:bg-violet-50 transition-colors"
                          >
                            Details
                          </button>

                          <button
                            disabled={isCurrentAdmin}
                            onClick={() => setUserToToggle(user)}
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                              user.active
                                ? 'text-rose-600 border-rose-200 hover:bg-rose-50'
                                : 'text-emerald-700 border-emerald-200 hover:bg-emerald-50'
                            } ${isCurrentAdmin ? 'opacity-40 cursor-not-allowed' : ''}`}
                            title={isCurrentAdmin ? 'Cannot deactivate your own admin account' : undefined}
                          >
                            {user.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-xs text-slate-500">
            <span>
              Showing page <strong>{page + 1}</strong> of <strong>{totalPages}</strong> ({totalElements} total users)
            </span>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
                className="text-xs py-1 px-3"
              >
                &larr; Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= totalPages - 1}
                onClick={() => setPage(page + 1)}
                className="text-xs py-1 px-3"
              >
                Next &rarr;
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Confirmation Modal for Activation / Deactivation */}
      {userToToggle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-3 text-amber-600">
              <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-lg">
                ⚠️
              </div>
              <h3 className="text-base font-bold text-slate-900">
                {userToToggle.active ? 'Deactivate Account?' : 'Reactivate Account?'}
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to {userToToggle.active ? 'deactivate' : 'reactivate'} the account for{' '}
              <strong>
                {userToToggle.firstName} {userToToggle.lastName}
              </strong>{' '}
              ({userToToggle.email})?
              {userToToggle.active
                ? ' Deactivated users cannot log in or participate in startup incubation activities.'
                : ' Reactivating will restore their login access and platform participation.'}
            </p>

            <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-slate-100">
              <Button
                variant="outline"
                onClick={() => setUserToToggle(null)}
                className="text-xs py-1.5 px-3.5"
              >
                Cancel
              </Button>
              <Button
                variant={userToToggle.active ? 'danger' : 'primary'}
                onClick={handleConfirmToggle}
                disabled={toggleStatusMutation.isPending}
                className="text-xs py-1.5 px-4"
              >
                {toggleStatusMutation.isPending
                  ? 'Saving...'
                  : userToToggle.active
                  ? 'Confirm Deactivation'
                  : 'Confirm Activation'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-violet-600 text-white font-extrabold flex items-center justify-center text-sm">
                  {viewingUser.firstName.charAt(0)}
                  {viewingUser.lastName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {viewingUser.firstName} {viewingUser.lastName}
                  </h3>
                  <p className="text-xs text-slate-500">{viewingUser.email}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Role</span>
                  <span className="font-semibold text-slate-900">{viewingUser.role}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status</span>
                  <span className="font-semibold text-slate-900">{viewingUser.active ? 'Active' : 'Deactivated'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Phone</span>
                  <span className="font-semibold text-slate-900">{viewingUser.phoneNumber || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Joined</span>
                  <span className="font-semibold text-slate-900">{new Date(viewingUser.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {viewingUser.role === 'ALUMNI' && viewingUser.company && (
                <div className="space-y-2 p-3 bg-violet-50/50 rounded-xl border border-violet-100">
                  <span className="text-[10px] font-bold text-violet-700 uppercase tracking-wider block">
                    Alumni Mentor Profile
                  </span>
                  <p className="font-semibold text-slate-900">{viewingUser.headline || `${viewingUser.jobTitle} at ${viewingUser.company}`}</p>
                  <p className="text-slate-600">Industry: {viewingUser.industryDomain} &bull; {viewingUser.yearsOfExperience} yrs exp</p>
                  {viewingUser.verificationNotes && (
                    <p className="text-slate-500 italic text-[11px] pt-1">
                      Verification notes: {viewingUser.verificationNotes}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 text-right">
              <Button variant="outline" onClick={() => setViewingUser(null)} className="text-xs">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsersPage;
