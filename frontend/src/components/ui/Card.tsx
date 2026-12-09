import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  hoverEffect = false,
  className = '',
  ...props
}) => {
  const baseStyle = 'bg-white border border-slate-200/80 rounded-xl p-6 shadow-[0_1px_3px_0_rgba(15,23,42,0.03),0_1px_2px_0_rgba(15,23,42,0.02)]';
  const hoverStyle = hoverEffect
    ? 'hover:shadow-[0_10px_20px_-10px_rgba(15,23,42,0.06),0_1px_3px_0_rgba(15,23,42,0.03)] hover:-translate-y-[1px] hover:border-slate-300 transition-all duration-300'
    : '';

  return (
    <div
      className={`${baseStyle} ${hoverStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
export default Card;
