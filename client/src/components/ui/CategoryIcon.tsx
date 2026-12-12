import React from 'react';
import { type Category, CATEGORY_CONFIG } from '../../types';

interface CategoryIconProps {
  category: Category;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const emojiSize: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-sm',
  md: 'text-xl',
  lg: 'text-3xl',
};

const labelSize: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const containerSize: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-14 h-14',
};

const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  showLabel = false,
  size = 'md',
  className = '',
}) => {
  const config = CATEGORY_CONFIG[category];

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className={`
          inline-flex items-center justify-center rounded-full shrink-0
          ${config.bgColor} ${containerSize[size]}
        `}
        title={config.label}
        aria-label={config.label}
      >
        <span className={emojiSize[size]} role="img" aria-label={config.label}>
          {config.emoji}
        </span>
      </span>

      {showLabel && (
        <span className={`font-medium ${config.color} ${labelSize[size]}`}>
          {config.label}
        </span>
      )}
    </span>
  );
};

export default CategoryIcon;
