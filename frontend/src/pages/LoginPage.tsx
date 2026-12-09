import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Alert } from '../components/ui/Alert';

/**
 * LoginPage: Premium SaaS-style Login view.
 * Aligns with Notion/Linear design semantics.
 */
export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [selectedDemoTab, setSelectedDemoTab] = useState<'alumni' | 'other'>('alumni');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const demoAlumniAccounts = [
    {
      domain: 'AI / Machine Learning',
      name: 'Alex Rivera',
      email: 'alex.ai@thinknova.edu',
      role: 'Principal ML Engineer',
      icon: '🤖',
      badgeColor: 'bg-violet-100 text-violet-800 border-violet-200',
    },
    {
      domain: 'Web Development / Full Stack',
      name: 'Liam Zhao',
      email: 'liam.webdev@thinknova.edu',
      role: 'Senior Full Stack Architect',
      icon: '💻',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    },
    {
      domain: 'Data Science / Analytics',
      name: 'Maya Lin',
      email: 'maya.data@thinknova.edu',
      role: 'Head of Data Science',
      icon: '📊',
      badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    },
    {
      domain: 'Cybersecurity',
      name: 'Elena Rostova',
      email: 'elena.cyber@thinknova.edu',
      role: 'Chief Information Security Officer',
      icon: '🛡️',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    },
    {
      domain: 'Cloud / DevOps',
      name: 'Vikram Sharma',
      email: 'vikram.cloud@thinknova.edu',
      role: 'Principal Cloud Architect',
      icon: '☁️',
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    },
    {
      domain: 'Business / Entrepreneurship',
      name: 'Rachel Morgan',
      email: 'rachel.business@thinknova.edu',
      role: 'Serial Founder & Venture Advisor',
      icon: '💼',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    },
  ];

  const demoOtherAccounts = [
    {
      type: 'Demo Student',
      name: 'Alex Student',
      email: 'alex.student@thinknova.edu',
      desc: 'Submit startup ideas & request mentorship',
      icon: '🚀',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-200',
    },
    {
      type: 'College Admin',
      name: 'College Admin',
      email: 'admin@thinknova.edu',
      desc: 'Verify alumni profiles & manage incubation',
      icon: '🏛️',
      badgeColor: 'bg-purple-100 text-purple-900 border-purple-200',
    },
    {
      type: 'Unverified Alumni (Demo)',
      name: 'Jason Cole',
      email: 'jason.unverified@thinknova.edu',
      desc: 'Pending admin review (excluded from recommendations)',
      icon: '⏳',
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-200',
    },
  ];

  const selectDemoAccount = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', 'Password@123', { shouldValidate: true });
    setErrorMsg(null);
  };

  const onSubmit = async (data: any) => {
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const loggedUser = await login(data.email, data.password);
      if (loggedUser.role === 'ADMIN') {
        navigate('/admin');
      } else if (loggedUser.role === 'ALUMNI') {
        navigate('/mentor/dashboard');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-xl space-y-5">
        
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <div className="w-11 h-11 rounded-xl bg-violet-600 flex items-center justify-center font-extrabold text-white shadow-md mx-auto text-xl tracking-tight">
            T
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">ThinkNova Incubation Platform</h2>
          <p className="text-xs text-slate-500">
            Sign in to access your domain dashboard, mentorship workflows, and startup incubation tools
          </p>
        </div>

        {/* Form Card */}
        <Card className="p-6 md:p-8 space-y-5 bg-white border border-slate-200/90 shadow-md rounded-2xl hover:border-violet-300 transition-all">
          {errorMsg && (
            <Alert variant="danger">
              {errorMsg}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Email */}
            <Input
              label="Email Address"
              type="email"
              placeholder="name@thinknova.edu"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address',
                },
              })}
            />

            {/* Password */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-semibold text-slate-600 tracking-wide">
                  Password
                </label>
                <span className="text-[11px] text-violet-600 font-medium">Demo: Password@123</span>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                className={`w-full px-3 py-2 rounded-lg bg-white border border-slate-200 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none text-slate-900 text-sm placeholder-slate-400 transition-all shadow-sm ${errors.password ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
                {...register('password', {
                  required: 'Password is required',
                })}
              />
              {errors.password && (
                <span className="text-xs text-red-500 block">
                  {errors.password.message}
                </span>
              )}
            </div>

            {/* Submit */}
            <Button
              type="submit"
              variant="primary"
              loading={isSubmitting}
              className="w-full mt-2 bg-violet-600 hover:bg-violet-700 font-semibold"
            >
              Sign In to Dashboard
            </Button>
          </form>
        </Card>

        {/* Demo Fast-Login Showcase Panel */}
        <Card className="p-5 bg-white/90 backdrop-blur-sm border border-violet-200/80 rounded-2xl shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-base">⚡</span>
              <span className="text-xs font-bold uppercase tracking-wider text-violet-900">
                Staff Demo Quick-Fill Accounts
              </span>
            </div>
            <div className="flex items-center gap-1 bg-violet-50 p-0.5 rounded-lg border border-violet-100 text-[11px]">
              <button
                type="button"
                onClick={() => setSelectedDemoTab('alumni')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  selectedDemoTab === 'alumni'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-violet-700 hover:bg-violet-100/60'
                }`}
              >
                Alumni by Domain ({demoAlumniAccounts.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedDemoTab('other')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  selectedDemoTab === 'other'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-violet-700 hover:bg-violet-100/60'
                }`}
              >
                Student & Admin
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Click any demo profile to instantly auto-populate credentials for individual login & inbox testing:
          </p>

          {selectedDemoTab === 'alumni' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {demoAlumniAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => selectDemoAccount(acc.email)}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-violet-400 hover:bg-violet-50/50 text-left transition-all duration-150 flex items-start gap-2.5 group hover:shadow-sm"
                >
                  <span className="text-lg p-1 rounded-lg bg-slate-50 group-hover:bg-white">{acc.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-bold text-xs text-slate-800 truncate">{acc.name}</span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${acc.badgeColor}`}>
                        ALUMNI
                      </span>
                    </div>
                    <span className="text-[11px] text-violet-700 font-semibold block truncate">{acc.domain}</span>
                    <span className="text-[10px] text-slate-400 block truncate">{acc.email}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {selectedDemoTab === 'other' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              {demoOtherAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => selectDemoAccount(acc.email)}
                  className="p-2.5 rounded-xl border border-slate-200 hover:border-violet-400 hover:bg-violet-50/50 text-left transition-all duration-150 flex flex-col justify-between gap-1.5 group hover:shadow-sm"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-base">{acc.icon}</span>
                    <span className="font-bold text-xs text-slate-800 truncate">{acc.name}</span>
                  </div>
                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border self-start ${acc.badgeColor}`}>
                    {acc.type}
                  </span>
                  <span className="text-[10px] text-slate-400 truncate">{acc.email}</span>
                  <span className="text-[10px] text-slate-500 leading-tight">{acc.desc}</span>
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Redirect */}
        <div className="text-center text-xs text-slate-500">
          Need a new account?{' '}
          <Link
            to="/register"
            className="text-violet-600 hover:text-violet-700 font-semibold transition-colors"
          >
            Sign up as Student or Alumni
          </Link>
        </div>

      </div>
    </div>
  );
};
export default LoginPage;
