import React, { useState, useEffect } from 'react';

interface FreshnessIndicatorProps {
  updatedAt: string; // ISO date string
  className?: string;
}

interface FreshnessConfig {
  dot: string;
  text: string;
  textColor: string;
}

const getFreshnessConfig = (updatedAt: string): FreshnessConfig => {
  const diffMs = Date.now() - new Date(updatedAt).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMin / 60);

  if (diffMin < 5) {
    return { dot: 'bg-green-500', text: 'Just now', textColor: 'text-green-700' };
  }
  if (diffMin < 60) {
    return {
      dot: 'bg-green-400',
      text: `Updated ${diffMin} min ago`,
      textColor: 'text-green-600',
    };
  }
  if (diffHours < 3) {
    return {
      dot: 'bg-yellow-400',
      text: `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`,
      textColor: 'text-yellow-700',
    };
  }
  if (diffHours < 12) {
    return {
      dot: 'bg-orange-400',
      text: `${diffHours} hours ago`,
      textColor: 'text-orange-700',
    };
  }
  return { dot: 'bg-gray-300', text: 'May be outdated', textColor: 'text-gray-500' };
};

const FreshnessIndicator: React.FC<FreshnessIndicatorProps> = ({
  updatedAt,
  className = '',
}) => {
  const [config, setConfig] = useState<FreshnessConfig>(() =>
    getFreshnessConfig(updatedAt)
  );

  useEffect(() => {
    setConfig(getFreshnessConfig(updatedAt));
    const interval = setInterval(() => {
      setConfig(getFreshnessConfig(updatedAt));
    }, 60000);
    return () => clearInterval(interval);
  }, [updatedAt]);

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      {/* Animated dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full ${config.dot} opacity-60`}
        />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${config.dot}`} />
      </span>
      <span className={`text-xs font-medium ${config.textColor}`}>{config.text}</span>
    </span>
  );
};

export default FreshnessIndicator;
