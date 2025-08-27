import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Settings, RefreshCw } from 'lucide-react';

interface FloatingActionButtonProps {
  isDark: boolean;
  onThemeToggle: () => void;
  onRefresh?: () => void;
}

const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  isDark,
  onThemeToggle,
  onRefresh
}) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const toggleOpen = () => setIsOpen(!isOpen);

  const buttonVariants = {
    closed: { rotate: 0 },
    open: { rotate: 180 }
  };

  const menuVariants = {
    closed: {
      scale: 0,
      opacity: 0,
      transition: {
        duration: 0.2
      }
    },
    open: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.3,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    closed: { scale: 0, opacity: 0 },
    open: { scale: 1, opacity: 1 }
  };

  return (
    <motion.div 
      className="floating-action-button"
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        pointerEvents: 'auto'
      }}
      initial="closed"
      animate={isOpen ? "open" : "closed"}
    >
      {/* Menu Items */}
      <motion.div
        variants={menuVariants}
        className="absolute bottom-16 right-0 flex flex-col space-y-3"
      >
        {/* Theme Toggle */}
        <motion.button
          variants={itemVariants}
          onClick={onThemeToggle}
          className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300 flex items-center justify-center"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </motion.button>

        {/* Refresh Button */}
        {onRefresh && (
          <motion.button
            variants={itemVariants}
            onClick={onRefresh}
            className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-full shadow-lg hover:shadow-xl transition-shadow duration-300 flex items-center justify-center"
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
          >
            <RefreshCw className="w-5 h-5" />
          </motion.button>
        )}
      </motion.div>

      {/* Main FAB */}
      <motion.button
        variants={buttonVariants}
        onClick={toggleOpen}
        className="w-14 h-14 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600 text-white rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        style={{
          background: 'linear-gradient(45deg, #667eea 0%, #764ba2 50%, #667eea 100%)',
          backgroundSize: '200% 200%',
          animation: 'gradient-shift 3s ease infinite'
        }}
      >
        <Settings className="w-6 h-6" />
      </motion.button>


    </motion.div>
  );
};

export default FloatingActionButton;
