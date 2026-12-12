import React from 'react';
import { type Severity, SEVERITY_CONFIG } from '../../types';

interface SeverityBadgeProps {
  severity: Severity;
  className?: string;
  showDot?: boolean;
}

const severityBorderColor: Record<Severity, string> = {
  CRITICAL: 'border-red-300',
  HIGH:     'border-orange-300',
  MEDIUM:   'border-yellow-300',
  LOW:      'border-green-300',
};

const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  className = '',
  showDot = true,
}) => {
  const config = SEVERITY_CONFIG[severity];
  const borderColor = severityBorderColor[severity];
  const isCritical = severity === 'CRITICAL';

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold
        border ${config.bgColor} ${config.color} ${borderColor}
        ${isCritical ? 'shadow-sm' : ''}
        ${className}
      `}
    >
      {showDot && (
        <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${config.dot}`} />
      )}
      {config.label}
      {isCritical && (
        <span className="ml-0.5 text-red-500 animate-pulse">!</span>
      )}
    </span>
  );
};

export default SeverityBadge;
