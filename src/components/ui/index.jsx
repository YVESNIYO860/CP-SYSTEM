import React from 'react';

import { twMerge } from 'tailwind-merge';

export const Button = ({ className, variant = 'primary', ...props }) => {
  const variants = {
    primary: 'bg-primary-600 text-surface-50 hover:bg-primary-700 shadow-sm shadow-primary-200',
    secondary: 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50',
    outline: 'bg-transparent text-primary-600 border border-primary-600 hover:bg-primary-50',
    ghost: 'bg-transparent text-gray-600 hover:bg-gray-100',
    danger: 'bg-red-600 text-surface-50 hover:bg-red-700 shadow-sm shadow-red-200',
  };

  return (
    <button
      className={twMerge(
        'px-4 py-2 rounded-lg font-medium transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
        variants[variant],
        className
      )}
      {...props}
    />
  );
};

export const Card = ({ className, children, ...props }) => {
  return (
    <div
      className={twMerge(
        'bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
