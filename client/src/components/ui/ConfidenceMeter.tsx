import React from 'react';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

interface ConfidenceMeterProps {
  score: number; // 0–100
  showLabel?: boolean;
  className?: string;
}

const getConfig = (score: number) => {
  if (score >= 70) {
    return {
      barColor: 'bg-green-500',
      trackColor: 'bg-green-100',
      textColor: 'text-green-700',
      label: 'Highly Reliable',
      Icon: ShieldCheck,
    };
  }
  if (score >= 40) {
    return {
      barColor: 'bg-yellow-400',
      trackColor: 'bg-yellow-100',
      textColor: 'text-yellow-700',
      label: 'Developing',
      Icon: ShieldAlert,
    };
  }
  return {
    barColor: 'bg-red-500',
    trackColor: 'bg-red-100',
    textColor: 'text-red-700',
    label: 'Unverified',
    Icon: ShieldX,
  };
};

const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  score,
  showLabel = true,
  className = '',
}) => {
  const clampedScore = Math.max(0, Math.min(100, score));
  const { barColor, trackColor, textColor, label, Icon } = getConfig(clampedScore);

  return (
    <div className={`space-y-1 ${className}`}>
      {showLabel && (
        <div className={`flex items-center justify-between text-xs font-medium ${textColor}`}>
          <span className="flex items-center gap-1">
            <Icon size={12} />
            {label}
          </span>
          <span>{clampedScore}%</span>
        </div>
      )}

      {/* Progress track */}
      <div className={`w-full h-2 rounded-full ${trackColor} overflow-hidden`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${clampedScore}%` }}
        />
      </div>

      {!showLabel && (
        <p className={`text-xs ${textColor} font-medium`}>
          {clampedScore}% · {label}
        </p>
      )}
    </div>
  );
};

export default ConfidenceMeter;
