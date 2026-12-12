import React from 'react';

type BadgeVariant = 'emergency' | 'warning' | 'info' | 'success' | 'default';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  emergency: 'bg-red-100 text-red-700 border border-red-200',
  warning:   'bg-yellow-100 text-yellow-700 border border-yellow-200',
  info:      'bg-blue-100 text-blue-700 border border-blue-200',
  success:   'bg-green-100 text-green-700 border border-green-200',
  default:   'bg-gray-100 text-gray-600 border border-gray-200',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
};

const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'sm',
  children,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 font-medium rounded-full ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;
