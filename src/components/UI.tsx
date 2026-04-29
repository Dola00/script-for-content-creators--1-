import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  id?: string;
  key?: React.Key;
}

export function Card({ children, className, onClick, id }: CardProps) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className={cn(
        "bg-transparent border border-white/10 overflow-hidden transition-all",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("text-[10px] px-2 py-0.5 bg-brand/10 text-brand border border-brand/30 rounded font-bold uppercase tracking-wider", className)}>
      {children}
    </span>
  );
}

export function MainButton({ children, onClick, loading, className, id }: { children: React.ReactNode; onClick?: () => void; loading?: boolean; className?: string; id?: string }) {
  return (
    <motion.button
      id={id}
      whileHover={{ scale: 1.02, backgroundColor: '#00FF80', color: '#000' }}
      whileTap={{ scale: 0.98 }}
      disabled={loading}
      onClick={onClick}
      className={cn(
        "px-8 py-4 bg-brand text-black font-black text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-colors",
        className
      )}
    >
      {loading ? (
        <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
      ) : children}
    </motion.button>
  );
}
