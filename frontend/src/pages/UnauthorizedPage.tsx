import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-[400px] text-center space-y-6">
        
        <Card className="p-8 space-y-6 hover:border-violet-300 hover:shadow-lg transition-all duration-300">
          <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 border border-red-100 flex items-center justify-center mx-auto text-xl font-bold shadow-sm">
            !
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Unauthorized Access</h1>
            <p className="text-slate-500 text-xs leading-relaxed">
              You do not have the required permissions or role validation to access this workspace. Please contact support if you believe this is an error.
            </p>
          </div>
          <Button
            onClick={() => navigate('/')}
            variant="outline"
            className="w-full"
          >
            Go back home
          </Button>
        </Card>

      </div>
    </div>
  );
};
export default UnauthorizedPage;
