import React from 'react';
import { motion } from 'framer-motion';

interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'error' | 'warning' | 'loading';
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
  className?: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = 'md',
  showPulse = true,
  className = ''
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'online':
        return {
          color: 'bg-green-500',
          pulseColor: 'bg-green-400',
          textColor: 'text-green-700',
          label: label || 'Online'
        };
      case 'offline':
        return {
          color: 'bg-gray-500',
          pulseColor: 'bg-gray-400',
          textColor: 'text-gray-700',
          label: label || 'Offline'
        };
      case 'error':
        return {
          color: 'bg-red-500',
          pulseColor: 'bg-red-400',
          textColor: 'text-red-700',
          label: label || 'Error'
        };
      case 'warning':
        return {
          color: 'bg-yellow-500',
          pulseColor: 'bg-yellow-400',
          textColor: 'text-yellow-700',
          label: label || 'Warning'
        };
      case 'loading':
        return {
          color: 'bg-blue-500',
          pulseColor: 'bg-blue-400',
          textColor: 'text-blue-700',
          label: label || 'Loading'
        };
      default:
        return {
          color: 'bg-gray-500',
          pulseColor: 'bg-gray-400',
          textColor: 'text-gray-700',
          label: label || 'Unknown'
        };
    }
  };

  const getSizeConfig = () => {
    switch (size) {
      case 'sm':
        return {
          dot: 'w-2 h-2',
          pulse: 'w-3 h-3',
          text: 'text-xs'
        };
      case 'md':
        return {
          dot: 'w-3 h-3',
          pulse: 'w-4 h-4',
          text: 'text-sm'
        };
      case 'lg':
        return {
          dot: 'w-4 h-4',
          pulse: 'w-5 h-5',
          text: 'text-base'
        };
      default:
        return {
          dot: 'w-3 h-3',
          pulse: 'w-4 h-4',
          text: 'text-sm'
        };
    }
  };

  const statusConfig = getStatusConfig();
  const sizeConfig = getSizeConfig();

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Pulse effect */}
        {showPulse && (
          <motion.div
            className={`absolute ${sizeConfig.pulse} ${statusConfig.pulseColor} rounded-full opacity-75`}
            animate={{
              scale: [1, 1.4, 1],
              opacity: [0.5, 0, 0.5]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}
        
        {/* Status dot */}
        <div className={`${sizeConfig.dot} ${statusConfig.color} rounded-full relative z-10`} />
      </div>
      
      {/* Label */}
      {statusConfig.label && (
        <span className={`${sizeConfig.text} ${statusConfig.textColor} font-medium`}>
          {statusConfig.label}
        </span>
      )}
    </div>
  );
};

export default StatusIndicator;
