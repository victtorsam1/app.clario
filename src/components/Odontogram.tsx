import React, { useState } from 'react';
import { cn } from './UI';
import { ToothStatus } from '../types';
import { AlertCircle, CheckCircle2, XCircle, Activity, ShieldCheck, Zap } from 'lucide-react';

interface OdontogramProps {
  patientId: number;
  data: ToothStatus[];
  onUpdate: (tooth: ToothStatus) => void;
}

export function Odontogram({ patientId, data, onUpdate }: OdontogramProps) {
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);

  const teethTop = Array.from({ length: 16 }, (_, i) => i + 1);
  const teethBottom = Array.from({ length: 16 }, (_, i) => 32 - i);

  const getToothStatus = (id: number) => {
    return data.find(t => t.id === id)?.condition || 'healthy';
  };

  const statusColors = {
    healthy: 'bg-teal-50 border-teal-200 text-teal-600',
    decayed: 'bg-red-50 border-red-200 text-red-600',
    missing: 'bg-gray-200 border-gray-300 text-gray-400',
    restored: 'bg-blue-50 border-blue-200 text-blue-600',
    implant: 'bg-indigo-50 border-indigo-200 text-indigo-600',
    canal: 'bg-amber-50 border-amber-200 text-amber-600'
  };

  const statusIcons = {
    healthy: <ShieldCheck size={12} />,
    decayed: <AlertCircle size={12} />,
    missing: <XCircle size={12} />,
    restored: <CheckCircle2 size={12} />,
    implant: <Zap size={12} />,
    canal: <Activity size={12} />
  };

  const handleStatusChange = (condition: ToothStatus['condition']) => {
    if (selectedTooth === null) return;
    onUpdate({ id: selectedTooth, condition });
    setSelectedTooth(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm overflow-x-auto">
        {/* Upper Arch */}
        <div className="flex justify-center gap-1.5 md:gap-3 min-w-max px-4">
          {teethTop.map(id => {
            const status = getToothStatus(id);
            const isSelected = selectedTooth === id;
            return (
              <div 
                key={id}
                onClick={() => setSelectedTooth(id)}
                className={cn(
                  "relative flex flex-col items-center justify-center w-10 h-14 md:w-12 md:h-16 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm",
                  isSelected ? "border-teal-500 ring-4 ring-teal-50 z-10" : "border-gray-100",
                  statusColors[status]
                )}
              >
                <span className="text-[10px] font-black absolute top-1">{id}</span>
                <div className="mt-2">{statusIcons[status]}</div>
                {status !== 'healthy' && (
                  <div className="absolute -bottom-1 w-2 h-2 rounded-full bg-current opacity-50" />
                )}
              </div>
            );
          })}
        </div>

        <div className="h-px bg-gray-50 w-full" />

        {/* Lower Arch */}
        <div className="flex justify-center gap-1.5 md:gap-3 min-w-max px-4">
          {teethBottom.map(id => {
            const status = getToothStatus(id);
            const isSelected = selectedTooth === id;
            return (
              <div 
                key={id}
                onClick={() => setSelectedTooth(id)}
                className={cn(
                  "relative flex flex-col items-center justify-center w-10 h-14 md:w-12 md:h-16 rounded-xl border-2 cursor-pointer transition-all hover:scale-105 active:scale-95 shadow-sm",
                  isSelected ? "border-teal-500 ring-4 ring-teal-50 z-10" : "border-gray-100",
                  statusColors[status]
                )}
              >
                <span className="text-[10px] font-black absolute top-1">{id}</span>
                <div className="mt-2">{statusIcons[status]}</div>
                {status !== 'healthy' && (
                  <div className="absolute -bottom-1 w-2 h-2 rounded-full bg-current opacity-50" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedTooth && (
        <div className="bg-teal-50/50 p-6 rounded-[32px] border border-teal-100 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-4">
            Definir status para o dente {selectedTooth}
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { id: 'healthy', label: 'Saudável', icon: <ShieldCheck size={16} /> },
              { id: 'decayed', label: 'Cárie', icon: <AlertCircle size={16} /> },
              { id: 'restored', label: 'Restaurado', icon: <CheckCircle2 size={16} /> },
              { id: 'missing', label: 'Ausente', icon: <XCircle size={16} /> },
              { id: 'implant', label: 'Implante', icon: <Zap size={16} /> },
              { id: 'canal', label: 'Canal', icon: <Activity size={16} /> }
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleStatusChange(opt.id as any)}
                className="flex items-center gap-3 p-3 bg-white hover:bg-teal-400 hover:text-white rounded-2xl border border-teal-100 transition-all font-bold text-xs text-teal-700 shadow-sm"
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!selectedTooth && (
        <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100 italic text-gray-400 text-xs">
          <Activity size={16} />
          Selecione um dente no mapa para atualizar seu status clínico.
        </div>
      )}
    </div>
  );
}
