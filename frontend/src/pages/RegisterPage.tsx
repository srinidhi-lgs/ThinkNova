import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';
import type { RoleType } from '../types/auth';

/**
 * RegisterPage: Premium SaaS register form template.
 * Highlights selected roles with sleek borders.
 */
export const RegisterPage: React.FC = () => {
  const { register: registerAuth } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      password: '',
      roleType: 'STUDENT' as RoleType,
    },
  });

  const roleType = watch('roleType');

  const onSubmit = async (data: any) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      let formattedData = { ...data };
      if (data.phoneNumber && !data.phoneNumber.startsWith('+')) {
        formattedData.phoneNumber = `+${data.phoneNumber}`;
      }
      await registerAuth(formattedData);
      navigate('/');
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Registration failed. Please check your data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-[440px] space-y-6">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-lg bg-violet-600 flex items-center justify-center font-bold text-white shadow-md mx-auto text-lg">
            T
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Create an account</h2>
          <p className="text-sm text-slate-500">
            Join the ThinkNova startup incubation platform
          </p>
        </div>

        {/* Card wrapper */}
        <Card className="p-8 space-y-6 hover:border-violet-300 hover:shadow-lg transition-all duration-300">
          {errorMsg && (
            <Alert variant="danger">
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* First & Last Name */}
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                placeholder="John"
                error={errors.firstName?.message}
                {...register('firstName', { required: 'Required' })}
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                error={errors.lastName?.message}
                {...register('lastName', { required: 'Required' })}
              />
            </div>

            {/* Email */}
            <Input
              label="Email Address"
              type="email"
              placeholder="name@example.com"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />

            {/* Phone */}
            <Input
              label="Phone Number"
              placeholder="+15550100"
              error={errors.phoneNumber?.message}
              {...register('phoneNumber', {
                required: 'Phone is required',
                pattern: {
                  value: /^\+?[1-9]\d{6,14}$/,
                  message: 'Invalid E.164 phone format (e.g. +15550100)',
                },
              })}
            />

            {/* Password */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 tracking-wide">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className={`w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm placeholder-slate-400 transition-all shadow-sm ${errors.password ? 'border-red-500' : ''}`}
                {...register('password', {
                  required: 'Password is required',
                  minLength: {
                    value: 8,
                    message: 'Must be at least 8 characters long',
                  },
                  validate: {
                    complexity: (v) => 
                      /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!])/.test(v) ||
                      'Must contain uppercase, lowercase, digit, and special char (@#$%^&+=!)',
                  }
                })}
              />
              {errors.password && (
                <span className="text-xs text-red-500 block">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Role Radio buttons */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-600 tracking-wide mb-1">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 gap-3">
                
                <label className={`border rounded-lg p-3 flex flex-col items-center justify-center cursor-pointer transition-all ${roleType === 'STUDENT' ? 'bg-violet-50 border-violet-300 text-violet-900' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                  <input
                    type="radio"
                    value="STUDENT"
                    {...register('roleType')}
                    className="sr-only"
                  />
                  <span className="text-xs font-semibold">Student</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">Incubatee</span>
                </label>

                <label className={`border rounded-lg p-3 flex flex-col items-center justify-center cursor-pointer transition-all ${roleType === 'ALUMNI' ? 'bg-violet-50 border-violet-300 text-violet-900' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                  <input
                    type="radio"
                    value="ALUMNI"
                    {...register('roleType')}
                    className="sr-only"
                  />
                  <span className="text-xs font-semibold">Alumni</span>
                  <span className="text-[9px] text-slate-400 mt-0.5">Founder / Mentor</span>
                </label>

              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              className="w-full mt-4"
            >
              Sign Up
            </Button>

          </form>
        </Card>

        {/* Redirect */}
        <div className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-violet-600 hover:text-violet-700 font-medium transition-colors"
          >
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};
export default RegisterPage;
