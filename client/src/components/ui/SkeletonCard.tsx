import React from 'react';

interface SkeletonCardProps {
  count?: number;
}

const SkeletonLine: React.FC<{ width?: string; height?: string }> = ({
  width = 'w-full',
  height = 'h-4',
}) => (
  <div className={`${width} ${height} bg-gray-200 rounded animate-pulse`} />
);

const SingleSkeletonCard: React.FC = () => (
  <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-3">
    {/* Header row */}
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse shrink-0" />
        <div className="space-y-1.5">
          <SkeletonLine width="w-28" height="h-4" />
          <SkeletonLine width="w-16" height="h-3" />
        </div>
      </div>
      <SkeletonLine width="w-16" height="h-5" />
    </div>

    {/* Title */}
    <SkeletonLine width="w-3/4" height="h-5" />

    {/* Description lines */}
    <div className="space-y-2">
      <SkeletonLine />
      <SkeletonLine width="w-5/6" />
    </div>

    {/* Tags row */}
    <div className="flex gap-2">
      <SkeletonLine width="w-20" height="h-6" />
      <SkeletonLine width="w-16" height="h-6" />
      <SkeletonLine width="w-24" height="h-6" />
    </div>

    {/* Footer */}
    <div className="flex items-center justify-between pt-1 border-t border-gray-100">
      <SkeletonLine width="w-24" height="h-3" />
      <SkeletonLine width="w-20" height="h-3" />
    </div>
  </div>
);

const SkeletonCard: React.FC<SkeletonCardProps> = ({ count = 3 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SingleSkeletonCard key={i} />
      ))}
    </>
  );
};

export default SkeletonCard;
