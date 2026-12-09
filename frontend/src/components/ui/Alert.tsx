import React from 'react';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info';
  title?: string;
}

export const Alert: React.FC<AlertProps> = ({
  children,
  variant = 'info',
  title,
  className = '',
  ...props
}) => {
  const variantStyles = {
    success: 'bg-emerald-50 border-emerald-200/60 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200/60 text-amber-800',
    danger: 'bg-red-50 border-red-200/60 text-red-850',
    info: 'bg-violet-50 border-violet-200/60 text-violet-850',
  };

  return (
    <div
      className={`border rounded-lg p-3.5 text-sm transition-all duration-200 ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {title && (
        <h5 className="font-semibold mb-1 leading-snug">
          {title}
        </h5>
      )}
      <div className="leading-relaxed">
        {children}
      </div>
    </div>
  );
};
export default Alert;
