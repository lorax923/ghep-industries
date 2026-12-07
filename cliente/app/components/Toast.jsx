'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell } from 'lucide-react';

export default function Toast({ message }) {
  return (
    <div className="pointer-events-none fixed top-4 inset-x-0 z-[90] flex justify-center px-4">
      <AnimatePresence>
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className="glass-card rounded-2xl px-5 py-3 flex items-center gap-3 text-sm font-medium shadow-2xl"
          >
            <span className="w-8 h-8 rounded-full bg-accent text-onaccent flex items-center justify-center"><Bell className="w-4 h-4" /></span>
            {message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
