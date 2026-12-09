import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import type { Category, StartupStage, IdeaVisibility, ApiResponse, StartupIdea } from '../types/idea';
import { Navbar } from '../components/Navbar';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea, Select } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

/**
 * CreateIdeaPage: Multi-input form allowing students to submit new startup ideas.
 * Styled with light premium components matching Notion/Vercel layouts.
 */
export const CreateIdeaPage: React.FC = () => {
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch categories
  const { data: categoriesData, isLoading: isLoadingCats } = useQuery<ApiResponse<Category[]>>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await axiosInstance.get<ApiResponse<Category[]>>('/ideas/categories');
      return res.data;
    },
  });

  const {
    register,
    handleSubmit,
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

  // Mutation to create idea
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await axiosInstance.post<ApiResponse<StartupIdea>>('/ideas', data);
      return res.data;
    },
    onSuccess: () => {
      navigate('/');
    },
    onError: (err: any) => {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to create startup idea. Title must be unique.');
    },
  });

  const onSubmit = (data: any) => {
    setErrorMsg(null);
    mutation.mutate(data);
  };

  const stages: StartupStage[] = ['IDEA', 'RESEARCH', 'VALIDATION', 'PROTOTYPE', 'MVP'];
  const visibilities: IdeaVisibility[] = ['PRIVATE', 'MENTORS_ONLY', 'PUBLIC'];

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="max-w-3xl mx-auto px-6 py-10 w-full flex-grow space-y-6">
        
        {/* Header Actions */}
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Create Idea Draft</h1>
            <p className="text-[11px] text-slate-500 mt-0.5">Scaffold and write startup ideas for AI incubation checks</p>
          </div>
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            size="sm"
          >
            Cancel
          </Button>
        </div>

        {/* Errors */}
        {errorMsg && (
          <Alert variant="danger">
            {errorMsg}
          </Alert>
        )}

        {/* Card Form */}
        <Card className="p-8 hover:border-violet-300 hover:shadow-lg transition-all duration-300">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Title */}
            <Input
              label="Startup Idea Title"
              type="text"
              placeholder="e.g. AI-Powered Retail Analytics"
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
              placeholder="Briefly explain the core value of this startup concept (max 512 characters)..."
              error={errors.shortDescription?.message}
              {...register('shortDescription', { 
                required: 'Short description is required', 
                maxLength: { value: 512, message: 'Max 512 characters' } 
              })}
            />

            {/* Stage, category, and visibility selectors */}
            <div className="grid md:grid-cols-3 gap-4">
              
              <Select
                label="Category"
                error={errors.categoryId?.message}
                {...register('categoryId', { required: 'Category is required' })}
              >
                <option value="">Select Category</option>
                {isLoadingCats ? (
                  <option disabled>Loading...</option>
                ) : (
                  categoriesData?.data.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))
                )}
              </Select>

              <Select
                label="Development Stage"
                error={errors.currentStage?.message}
                {...register('currentStage', { required: 'Stage is required' })}
              >
                {stages.map((stg) => (
                  <option key={stg} value={stg}>{stg}</option>
                ))}
              </Select>

              <Select
                label="Visibility"
                error={errors.visibility?.message}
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
                placeholder="e.g. AgriTech, E-Commerce"
                error={errors.industry?.message}
                {...register('industry', { required: 'Industry is required', maxLength: { value: 100, message: 'Max 100 characters' } })}
              />

              <Input
                label="Target Audience"
                type="text"
                placeholder="e.g. Small Farms, B2B SaaS startups"
                error={errors.targetAudience?.message}
                {...register('targetAudience', { required: 'Audience is required', maxLength: { value: 255, message: 'Max 255 characters' } })}
              />

            </div>

            {/* Problem Statement */}
            <Textarea
              label="Problem Statement"
              rows={4}
              placeholder="What core problems are your users facing? Detail them here..."
              error={errors.problemStatement?.message}
              {...register('problemStatement', { required: 'Problem statement is required' })}
            />

            {/* Proposed Solution */}
            <Textarea
              label="Proposed Solution"
              rows={4}
              placeholder="How does your product/service resolve the problem stated above?"
              error={errors.proposedSolution?.message}
              {...register('proposedSolution', { required: 'Proposed solution is required' })}
            />

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              loading={mutation.isPending}
              className="w-full mt-4"
            >
              Save as Draft
            </Button>

          </form>
        </Card>

      </main>
    </div>
  );
};
export default CreateIdeaPage;
