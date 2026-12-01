import { forwardRef } from 'react';
import { motion } from 'framer-motion';

const TypingIndicator = forwardRef(function TypingIndicator(_props, ref) {
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="p-4 rounded-lg bg-slate-900/40 mr-12 border-r-2 border-purple-500"
    >
      <span className="text-[10px] font-bold block mb-2 uppercase text-slate-500">AI ASSISTANT</span>
      <div className="flex items-center gap-2">
        <motion.div
          animate={{
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-sm text-purple-400"
        >
          ⟨ Transformer V3 generuje odpoveď
        </motion.div>
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-cyan-500 rounded-full"
              animate={{
                y: [0, -8, 0],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 0.8,
                repeat: Infinity,
                delay: i * 0.15,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
        <motion.div
          animate={{
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="text-sm text-purple-400"
        >
          ⟩
        </motion.div>
      </div>
      
      {/* Scanning line effect */}
      <motion.div
        className="h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent mt-3"
        animate={{
          x: [-100, 300],
          opacity: [0, 1, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear"
        }}
      />
    </motion.div>
  );
});

export default TypingIndicator;