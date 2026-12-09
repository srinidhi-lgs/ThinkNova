import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import type { Category, StartupStage, IdeaVisibility, ApiResponse, StartupIdea } from '../types/idea';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea, Select } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

/**
 * EditIdeaPage: Form editor pre-populated with startup details.
 * Prevents modifications for non-draft ideas.
 */
export const EditIdeaPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch categories
  const { data: categoriesData } = useQuery<ApiResponse<Category[]>>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Category[]>>('/ideas/categories');
      return res.data;
    },
  });

  // Fetch existing details
  const { data: ideaData, isLoading: isLoadingIdea } = useQuery<ApiResponse<StartupIdea>>({
    queryKey: ['idea-details', id],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<StartupIdea>>(`/ideas/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      shortDescription: '',
      problemStatement: '',
      proposedSolution: '',
      targetAudience: '',
      industry: '',
      categoryId: '',
      currentStage: 'IDEA' as StartupStage,
      visibility: 'PRIVATE' as IdeaVisibility,
    },
  });

  // Pre-populate fields
  useEffect(() => {
    if (ideaData?.data) {
      const idea = ideaData.data;
      if (idea.status !== 'DRAFT') {
        setErrorMsg('Only draft startup ideas can be updated.');
      }
      setValue('title', idea.title);
      setValue('shortDescription', idea.shortDescription);
      setValue('problemStatement', idea.problemStatement);
      setValue('proposedSolution', idea.proposedSolution);
      setValue('targetAudience', idea.targetAudience);
      setValue('industry', idea.industry);
      setValue('categoryId', idea.category.id);
      setValue('currentStage', idea.currentStage);
      setValue('visibility', idea.visibility);
    }
  }, [ideaData, setValue]);

  // Mutation to update idea
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await axiosInstance.put<ApiResponse<StartupIdea>>(`/ideas/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      navigate(`/ideas/${id}`);
    },
    onError: (err: any) => {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to update startup idea.');
    },
  });

  const onSubmit = (data: any) => {
    if (ideaData?.data.status !== 'DRAFT') {
      alert('Cannot update a submitted idea.');
      return;
    }
    setErrorMsg(null);
    mutation.mutate(data);
  };

  const stages: StartupStage[] = ['IDEA', 'RESEARCH', 'VALIDATION', 'PROTOTYPE', 'MVP'];
  const visibilities: IdeaVisibility[] = ['PRIVATE', 'MENTORS_ONLY', 'PUBLIC'];

  if (isLoadingIdea) {
    return (
      <div className="min-h-screen bg-[#F5F3FF] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const isLocked = ideaData?.data.status !== 'DRAFT';

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10 w-full flex-grow space-y-6">
        
        {/* Header Actions */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Edit Startup Idea</h1>
            <p className="text-[11px] text-slate-500 mt-0.5">Modify values and save progress drafts</p>
          </div>
          <Button
            onClick={() => navigate(`/ideas/${id}`)}
            variant="outline"
            size="sm"
          >
            Cancel
          </Button>
        </div>

        {/* Warning lock */}
        {isLocked && (
          <Alert variant="warning" title="Locked Concept">
            This idea has been submitted and is currently locked. Modifying fields is disabled.
          </Alert>
        )}

        {/* Error Alert */}
        {errorMsg && !isLocked && (
          <Alert variant="danger">
            {errorMsg}
          </Alert>
        )}

        {/* Form card */}
        <Card className="p-8 hover:border-violet-300 hover:shadow-lg transition-all duration-300">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Title */}
            <Input
              label="Startup Idea Title"
              type="text"
              disabled={isLocked}
              error={errors.title?.message}
              {...register('title', { 
                required: 'Title is required', 
                maxLength: { value: 255, message: 'Max 255 characters' } 
              })}
            />

            {/* Short Description */}
            <Textarea
              label="Short Concept Description"
              rows={3}
              disabled={isLocked}
              error={errors.shortDescription?.message}
              {...register('shortDescription', { 
                required: 'Short description is required', 
                maxLength: { value: 512, message: 'Max 512 characters' } 
              })}
            />

            {/* Select options */}
            <div className="grid md:grid-cols-3 gap-4">
              
              <Select
                label="Category"
                disabled={isLocked}
                {...register('categoryId', { required: 'Category is required' })}
              >
                {categoriesData?.data.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </Select>

              <Select
                label="Development Stage"
                disabled={isLocked}
                {...register('currentStage', { required: 'Stage is required' })}
              >
                {stages.map((stg) => (
                  <option key={stg} value={stg}>{stg}</option>
                ))}
              </Select>

              <Select
                label="Visibility"
                disabled={isLocked}
                {...register('visibility', { required: 'Visibility is required' })}
              >
                {visibilities.map((vis) => (
                  <option key={vis} value={vis}>{vis.replace('_', ' ')}</option>
                ))}
              </Select>

            </div>

            {/* Industry / Target Audience */}
            <div className="grid md:grid-cols-2 gap-4">
              
              <Input
                label="Target Industry"
                type="text"
                disabled={isLocked}
                error={errors.industry?.message}
                {...register('industry', { required: 'Industry is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
              />

              <Input
                label="Target Audience"
                type="text"
                disabled={isLocked}
                error={errors.targetAudience?.message}
                {...register('targetAudience', { required: 'Audience is required', maxLength: { value: 255, message: 'Max 255 characters' } })}
              />

            </div>

            {/* Problem Statement */}
            <Textarea
              label="Problem Statement"
              rows={4}
              disabled={isLocked}
              error={errors.problemStatement?.message}
              {...register('problemStatement', { required: 'Problem statement is required' })}
            />

            {/* Proposed Solution */}
            <Textarea
              label="Proposed Solution"
              rows={4}
              disabled={isLocked}
              error={errors.proposedSolution?.message}
              {...register('proposedSolution', { required: 'Proposed solution is required' })}
            />

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              disabled={isLocked}
              loading={mutation.isPending}
              className="w-full mt-4"
            >
              Update Idea Draft
            </Button>

          </form>
        </Card>

      </main>
    </div>
  );
};
export default EditIdeaPage;
