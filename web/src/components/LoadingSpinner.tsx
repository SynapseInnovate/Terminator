import React from 'react';
import { motion } from 'framer-motion';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'gradient';
  className?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'md', 
  variant = 'primary',
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const variantClasses = {
    primary: 'border-primary-500',
    secondary: 'border-gray-400',
    gradient: 'border-transparent'
  };

  return (
    <div className={`relative inline-block ${sizeClasses[size]} ${className}`}>
      {variant === 'gradient' ? (
        <motion.div
          className={`${sizeClasses[size]} rounded-full`}
          style={{
            background: 'conic-gradient(from 0deg, #3b82f6, #8b5cf6, #ec4899, #3b82f6)',
            mask: 'radial-gradient(circle at center, transparent 30%, black 32%)',
            WebkitMask: 'radial-gradient(circle at center, transparent 30%, black 32%)',
          }}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ) : (
        <motion.div
          className={`${sizeClasses[size]} border-2 ${variantClasses[variant]} border-solid rounded-full border-t-transparent`}
          animate={{ rotate: 360 }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      )}
    </div>
  );
};

export default LoadingSpinner;
