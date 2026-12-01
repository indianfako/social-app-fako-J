import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PullToRefreshIndicator({ pullY, isRefreshing }) {
  if (pullY <= 0 && !isRefreshing) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: isRefreshing ? 40 : pullY }}
        exit={{ opacity: 0, height: 0 }}
        className="flex items-center justify-center overflow-hidden"
      >
        <motion.div
          animate={isRefreshing ? { rotate: 360 } : { rotate: (pullY / 64) * 180 }}
          transition={isRefreshing ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : {}}
          className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full"
        />
      </motion.div>
    </AnimatePresence>
  );
}