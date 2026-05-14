import React from 'react';
import clsx from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'green' | 'red' | 'yellow' | 'blue' | 'gray';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'blue', size = 'md' }) => {
  const variants = {
    green:  'bg-green-100 text-green-700 ring-green-200',
    red:    'bg-red-100 text-red-700 ring-red-200',
    yellow: 'bg-yellow-100 text-yellow-700 ring-yellow-200',
    blue:   'bg-blue-100 text-blue-700 ring-blue-200',
    gray:   'bg-gray-100 text-gray-700 ring-gray-200',
  };
  const sizes = { sm: 'px-2 py-0.5 text-xs', md: 'px-2.5 py-1 text-xs' };
  return (
    <span className={clsx('inline-flex items-center font-medium rounded-full ring-1', variants[variant], sizes[size])}>
      {children}
    </span>
  );
};
