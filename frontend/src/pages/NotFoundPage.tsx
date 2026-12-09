import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F3FF] text-slate-900 flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-[400px] text-center space-y-6">
        
        <Card className="p-8 space-y-6 hover:border-violet-300 hover:shadow-lg transition-all duration-300">
          <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 border border-slate-200 flex items-center justify-center mx-auto text-base font-bold shadow-sm">
            404
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Page Not Found</h1>
            <p className="text-slate-500 text-xs leading-relaxed">
              The page you are looking for does not exist or has been moved. Use the button below to return to safety.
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
export default NotFoundPage;
