import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import adminApi from '../../api/adminApi';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Alert } from '../../components/ui/Alert';
import { Skeleton } from '../../components/ui/Skeleton';
import type { AlumniProfile, AlumniVerificationStatus } from '../../types/alumni';

export const AdminVerificationsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const highlightedId = searchParams.get('id');

  const [statusFilter, setStatusFilter] = useState<'ALL' | AlumniVerificationStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected alumni profile for review modal
  const [selectedProfile, setSelectedProfile] = useState<AlumniProfile | null>(null);
  const [decisionNotes, setDecisionNotes] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Fetch alumni profiles
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['admin-alumni-verifications', statusFilter],
    queryFn: () => adminApi.getAlumniVerifications(statusFilter === 'ALL' ? undefined : statusFilter),
  });

  const profilesList = data?.data || [];

  // Filter profiles based on search query
  const filteredProfiles = useMemo(() => {
    return profilesList.filter((profile) => {
      const matchSearch =
        !searchQuery.trim() ||
        `${profile.firstName} ${profile.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.industryDomain?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.headline?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        profile.email?.toLowerCase().includes(searchQuery.toLowerCase());

      return matchSearch;
    });
  }, [profilesList, searchQuery]);

  // Verification Mutation
  const verifyMutation = useMutation({
    mutationFn: async ({
      mentorId,
      status,
      notes,
    }: {
      mentorId: string;
      status: AlumniVerificationStatus;
      notes: string;
    }) => {
      return adminApi.verifyAlumni(mentorId, { status, notes });
    },
    onSuccess: (_res, vars) => {
      queryClient.invalidateQueries({ queryKey: ['admin-alumni-verifications'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-stats'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview-counts'] });
      setActionSuccess(
        `Alumni profile for ${selectedProfile?.firstName} ${selectedProfile?.lastName} successfully updated to ${vars.status}.`
      );
      setSelectedProfile(null);
      setDecisionNotes('');
    },
    onError: (err: any) => {
      setActionError(err.message || 'Failed to update verification status.');
    },
  });

  const handleOpenReview = (profile: AlumniProfile) => {
    setSelectedProfile(profile);
    setDecisionNotes(profile.verificationNotes || '');
    setActionError(null);
    setActionSuccess(null);
  };

  const handleDecision = (status: AlumniVerificationStatus) => {
    if (!selectedProfile?.id) return;

    if (status === 'REJECTED' && !decisionNotes.trim()) {
      setActionError('Please provide a rejection reason/note so the alumni understands what credentials need updating.');
      return;
    }

    setActionError(null);
    verifyMutation.mutate({
      mentorId: selectedProfile.id,
      status,
      notes: decisionNotes.trim(),
    });
  };

  const getStatusBadge = (status?: AlumniVerificationStatus) => {
    switch (status) {
      case 'VERIFIED':
        return (
          <Badge variant="success" className="text-xs px-2.5 py-0.5">
            ✓ Verified Mentor
          </Badge>
        );
      case 'REJECTED':
        return (
          <Badge variant="danger" className="text-xs px-2.5 py-0.5">
            ✕ Rejected
          </Badge>
        );
      default:
        return (
          <Badge variant="warning" className="text-xs px-2.5 py-0.5 bg-amber-50 text-amber-800 border-amber-300">
            ⏳ Pending Review
          </Badge>
        );
    }
  };

  return (
    <AdminLayout
      title="Alumni Mentor Verification"
      subtitle="Review qualifications, verify institutional alumni status, and authorize mentors for startup matching"
      actions={
        <Button variant="outline" onClick={() => refetch()} className="text-xs">
          Refresh List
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

      {error && (
        <Alert variant="danger">
          Failed to load alumni profiles. Please check backend connection.
        </Alert>
      )}

      {/* Filter and Search Bar */}
      <Card className="p-4 border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center space-x-1.5 p-1 bg-slate-100/80 rounded-xl overflow-x-auto text-xs">
            {(['ALL', 'PENDING', 'VERIFIED', 'REJECTED'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-white text-violet-700 shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab === 'ALL'
                  ? 'All Profiles'
                  : tab === 'PENDING'
                  ? '⏳ Pending Review'
                  : tab === 'VERIFIED'
                  ? '✓ Verified'
                  : '✕ Rejected'}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="w-full sm:w-72">
            <Input
              placeholder="Search by name, company, skill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs py-1.5"
            />
          </div>
        </div>
      </Card>

      {/* Profiles List / Cards */}
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : filteredProfiles.length === 0 ? (
        <Card className="p-12 text-center border-slate-200/80 shadow-xs">
          <div className="text-3xl mb-2">🛡️</div>
          <h3 className="text-sm font-bold text-slate-800">No Alumni Profiles Found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {statusFilter !== 'ALL'
              ? `There are no alumni mentor profiles currently marked as ${statusFilter}.`
              : 'No alumni have registered or submitted mentor profiles matching your query.'}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredProfiles.map((profile) => {
            const isHighlighted = highlightedId && profile.id === highlightedId;

            return (
              <Card
                key={profile.id}
                className={`p-5 border-slate-200/80 hover:shadow-md transition-all ${
                  isHighlighted ? 'ring-2 ring-violet-500 bg-violet-50/20' : ''
                }`}
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  {/* Left Column: Avatar & Basic Info */}
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-sm shadow-sm shrink-0">
                      {profile.firstName.charAt(0)}
                      {profile.lastName.charAt(0)}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">
                          {profile.firstName} {profile.lastName}
                        </h3>
                        {getStatusBadge(profile.verificationStatus)}
                        {profile.availableForMentoring ? (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                            Open to Mentees ({profile.maxActiveMentees || 3} max)
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            Mentorship Paused
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-700">
                        {profile.headline || `${profile.jobTitle || 'Professional'} at ${profile.company}`}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-0.5">
                        <span>🏢 <strong>{profile.company}</strong></span>
                        <span>🏷️ <strong>{profile.industryDomain}</strong></span>
                        <span>⏱️ <strong>{profile.yearsOfExperience} yrs</strong> experience</span>
                        {profile.graduationYear && (
                          <span>🎓 Class of <strong>{profile.graduationYear}</strong> ({profile.degree || 'Degree'})</span>
                        )}
                        {profile.email && <span>✉️ {profile.email}</span>}
                      </div>

                      {/* Skills Tags */}
                      {profile.skills && profile.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {profile.skills.slice(0, 6).map((skill, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md"
                            >
                              {skill}
                            </span>
                          ))}
                          {profile.skills.length > 6 && (
                            <span className="text-[10px] text-slate-400 self-center">
                              +{profile.skills.length - 6} more
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Verification Action */}
                  <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2.5 w-full lg:w-auto shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0">
                    {profile.linkedinUrl && (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-blue-200 hover:bg-blue-50/50"
                      >
                        <span>LinkedIn</span>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      </a>
                    )}

                    <Button
                      variant={profile.verificationStatus === 'PENDING' ? 'primary' : 'outline'}
                      onClick={() => handleOpenReview(profile)}
                      className="text-xs py-1.5 px-3.5"
                    >
                      {profile.verificationStatus === 'PENDING' ? 'Review & Verify' : 'View Details'}
                    </Button>
                  </div>
                </div>

                {/* Audit trail / notes if previously verified or rejected */}
                {profile.verificationNotes && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-slate-500 bg-slate-50/60 p-2.5 rounded-lg">
                    <span className="font-semibold text-slate-700">Verification Record: </span>
                    {profile.verificationNotes}
                    {profile.verifiedBy && (
                      <span className="text-[11px] text-slate-400 block mt-0.5">
                        Reviewed by {profile.verifiedBy} on {profile.verifiedAt ? new Date(profile.verifiedAt).toLocaleDateString() : 'N/A'}
                      </span>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Review & Verification Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 flex flex-col">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white z-10">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-violet-600 text-white font-extrabold flex items-center justify-center text-sm">
                  {selectedProfile.firstName.charAt(0)}
                  {selectedProfile.lastName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Review Alumni Profile
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedProfile.firstName} {selectedProfile.lastName} &bull; {selectedProfile.email}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfile(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 text-xs text-slate-700">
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

              {/* Status Header */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Current Verification Status
                  </span>
                  <div className="mt-1">{getStatusBadge(selectedProfile.verificationStatus)}</div>
                </div>
                {selectedProfile.linkedinUrl && (
                  <a
                    href={selectedProfile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1.5 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <span>View LinkedIn Profile</span>
                    <span>&nearr;</span>
                  </a>
                )}
              </div>

              {/* Professional Credentials Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Company & Position
                  </span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedProfile.jobTitle || 'Professional'} at {selectedProfile.company}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Industry / Domain
                  </span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedProfile.industryDomain} ({selectedProfile.yearsOfExperience} years experience)
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Academic Graduation
                  </span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedProfile.degree || 'Degree'} &bull; Class of {selectedProfile.graduationYear || 'N/A'}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Mentoring Capacity
                  </span>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {selectedProfile.availableForMentoring ? `Available (max ${selectedProfile.maxActiveMentees || 3} active)` : 'Paused'}
                  </p>
                </div>
              </div>

              {/* Headline & Bio */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Headline
                </span>
                <p className="text-slate-800 italic mt-0.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  "{selectedProfile.headline}"
                </p>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Professional Bio
                </span>
                <p className="text-slate-600 mt-0.5 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100 whitespace-pre-wrap">
                  {selectedProfile.bio}
                </p>
              </div>

              {/* Skills & Expertise */}
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Verified Skills & Expertise Domains
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(selectedProfile.skills || []).map((s, i) => (
                    <span key={i} className="bg-violet-50 text-violet-700 px-2 py-0.5 rounded text-[11px] font-semibold border border-violet-200">
                      {s}
                    </span>
                  ))}
                  {(selectedProfile.expertiseAreas || []).map((e, i) => (
                    <span key={i} className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[11px] font-semibold border border-indigo-200">
                      ★ {e}
                    </span>
                  ))}
                </div>
              </div>

              {/* Admin Decision Note Input */}
              <div className="pt-3 border-t border-slate-200">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                  Administrator Notes / Rejection Reason
                </label>
                <textarea
                  rows={3}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Verified against alumni registry class of 2018. OR: Please attach proof of graduation or valid LinkedIn profile."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  * Note: Rejection requires a reason explaining what details or documents the applicant should provide.
                </p>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between sticky bottom-0">
              <Button
                variant="outline"
                onClick={() => setSelectedProfile(null)}
                className="text-xs"
              >
                Cancel
              </Button>

              <div className="flex items-center space-x-2">
                <Button
                  variant="danger"
                  onClick={() => handleDecision('REJECTED')}
                  disabled={verifyMutation.isPending}
                  className="text-xs py-2 px-3.5"
                >
                  {verifyMutation.isPending ? 'Processing...' : '✕ Reject Profile'}
                </Button>

                <Button
                  variant="primary"
                  onClick={() => handleDecision('VERIFIED')}
                  disabled={verifyMutation.isPending}
                  className="text-xs py-2 px-4 bg-emerald-600 hover:bg-emerald-700"
                >
                  {verifyMutation.isPending ? 'Processing...' : '✓ Approve & Verify'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVerificationsPage;
