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
    primary: 'bg-teal-500 text-white hover:bg-teal-600 active:scale-95 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2.5 rounded-2xl font-bold shadow-lg shadow-teal-500/20',
    outline: 'bg-transparent border border-slate-200 text-slate-600 hover:border-teal-500 hover:text-teal-600 active:scale-95 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed px-6 py-2.5 rounded-2xl font-bold',
    teal: 'bg-gradient-to-br from-teal-500 to-teal-700 text-white hover:shadow-xl hover:shadow-teal-500/20 active:scale-95 transition-all outline-none px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-teal-500/10',
    ghost: 'bg-slate-50 border border-slate-100 text-slate-600 hover:bg-slate-100 transition-all outline-none px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2',
    danger: 'bg-red-50 text-red-500 border border-red-100 hover:bg-red-100 active:scale-95 transition-all outline-none px-6 py-2.5 rounded-2xl font-bold flex items-center gap-2'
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
  variant?: 'green' | 'amber' | 'red' | 'blue' | 'gray' | 'teal' | 'danger';
}) {
  const variants = {
    green: 'bg-green-50 text-green-700 border border-green-100',
    amber: 'bg-amber-50 text-amber-700 border border-amber-100',
    red: 'bg-red-50 text-red-700 border border-red-100',
    blue: 'bg-blue-50 text-blue-700 border border-blue-100',
    gray: 'bg-slate-100 text-slate-600 border border-slate-200',
    teal: 'bg-teal-50 text-teal-600 border border-teal-100',
    danger: 'bg-red-500 text-white shadow-sm shadow-red-500/20'
  };

  return (
    <span 
      className={cn('px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest whitespace-nowrap inline-flex items-center justify-center', variants[variant], className)}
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
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 block">
          {label}
        </label>
      )}
      <input 
        className={cn(
          "w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 px-5 outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all font-medium text-sm text-slate-700 placeholder:text-slate-300",
          error && "border-red-300 focus:border-red-400 focus:ring-red-500/5",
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
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 block">
          {label}
        </label>
      )}
      <div className="relative">
        <select 
          className={cn(
            "w-full bg-slate-50 border border-slate-100 rounded-2xl py-3.5 px-5 outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all font-bold text-sm text-slate-700 appearance-none cursor-pointer",
            error && "border-red-300 focus:border-red-400 focus:ring-red-500/5",
            className
          )}
          {...props}
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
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
    <div className={cn('bg-white border border-slate-100 rounded-3xl p-6 md:p-8 transition-all shadow-sm hover:shadow-md', className)} {...props}>
      {title && (
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-display font-black text-slate-800 text-xl tracking-tight leading-none">{title}</h3>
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
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0" 
        onClick={onClose} 
      />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 40 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="bg-white rounded-[2.5rem] p-8 md:p-10 w-full max-w-xl shadow-[0_50px_100px_rgba(0,0,0,0.15)] relative z-10 border border-slate-100 overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-teal-400 to-teal-600" />
        
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-display font-black text-3xl text-slate-800 tracking-tight">{title}</h2>
          <button 
            onClick={onClose}
            className="w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-slate-50 text-slate-400 hover:text-slate-900 transition-all active:scale-95"
          >
            <MoreHorizontal size={24} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
