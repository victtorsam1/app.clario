import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'motion/react';
import { MoreHorizontal } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Button({ 
  className, 
  variant = 'primary', 
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'outline' | 'teal' | 'ghost' | 'danger' 
}) {
  const variants = {
    primary: 'bg-teal-400 text-white hover:bg-teal-600 active:scale-95 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-medium',
    outline: 'bg-transparent border border-white/30 text-white hover:border-white/70 active:scale-95 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2 rounded-lg font-medium',
    teal: 'bg-teal-400 text-white hover:bg-teal-600 transition-all outline-none px-4 py-2 rounded-lg font-medium flex items-center gap-2',
    ghost: 'bg-transparent border border-gray-200 text-gray-600 hover:bg-gray-100 transition-all outline-none px-4 py-2 rounded-lg font-medium flex items-center gap-2',
    danger: 'bg-red-50 text-red-400 border border-red-200 hover:bg-red-100 transition-all outline-none px-4 py-2 rounded-lg font-medium flex items-center gap-2'
  };

  return (
    <button 
      className={cn(variants[variant], className)} 
      {...props} 
    />
  );
}

export function Badge({ 
  children, 
  variant = 'teal',
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { 
  variant?: 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'teal';
}) {
  const variants = {
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
    gray: 'bg-gray-100 text-gray-600',
    teal: 'bg-teal-50 text-teal-600',
  };

  return (
    <span 
      className={cn('px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-tight whitespace-nowrap', variants[variant], className)}
      {...props}
    >
      {children}
    </span>
  );
}

export function Input({ 
  label, 
  error, 
  className, 
  ...props 
}: React.InputHTMLAttributes<HTMLInputElement> & { 
  label?: string; 
  error?: string; 
}) {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 block">
          {label}
        </label>
      )}
      <input 
        className={cn(
          "w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 px-5 outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-50/50 transition-all font-medium text-sm text-gray-700 placeholder:text-gray-300",
          error && "border-red-300 focus:border-red-400 focus:ring-red-50/50",
          className
        )}
        {...props}
      />
      {error && <p className="text-[10px] font-bold text-red-400 pl-1">{error}</p>}
    </div>
  );
}

export function Select({ 
  label, 
  options, 
  error, 
  className, 
  ...props 
}: React.SelectHTMLAttributes<HTMLSelectElement> & { 
  label?: string; 
  options: { value: string; label: string }[];
  error?: string; 
}) {
  return (
    <div className="space-y-1.5 w-full font-sans">
      {label && (
        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1 block">
          {label}
        </label>
      )}
      <div className="relative">
        <select 
          className={cn(
            "w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 px-5 outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-50/50 transition-all font-bold text-sm text-gray-700 appearance-none cursor-pointer",
            error && "border-red-300 focus:border-red-400 focus:ring-red-50/50",
            className
          )}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-300">
          <MoreHorizontal size={16} className="rotate-90" />
        </div>
      </div>
      {error && <p className="text-[10px] font-bold text-red-400 pl-1">{error}</p>}
    </div>
  );
}

export function Card({ 
  children, 
  title, 
  headerAction,
  className,
  ...props
}: { 
  children: React.ReactNode; 
  title?: React.ReactNode; 
  headerAction?: React.ReactNode;
  className?: string;
  [key: string]: any;
}) {
  return (
    <div className={cn('bg-white border border-gray-200 rounded-2xl p-6 transition-all', className)} {...props}>
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-gray-800 text-lg leading-none">{title}</h3>
          {headerAction}
        </div>
      )}
      {children}
    </div>
  );
}

export function Modal({ 
  isOpen, 
  onClose, 
  title, 
  children 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode; 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-teal-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="fixed inset-0" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-xl shadow-2xl relative z-10 border border-gray-100"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-display font-extrabold text-2xl text-gray-800">{title}</h2>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors"
          >
            <MoreHorizontal size={20} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
