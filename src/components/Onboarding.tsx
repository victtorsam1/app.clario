import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button, Card, Badge, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { User, ClipboardList, Briefcase, Building2, CheckCircle2, AlertCircle } from 'lucide-react';

export function Onboarding() {
  const { updateProfile } = useApp();
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    cro: '',
    clinicName: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!formData.name || !formData.specialty || !formData.cro) {
      setError('Por favor, preencha todos os campos obrigatórios.');
      return;
    }
    updateProfile(formData);
  };

  return (
    <div className="min-h-screen bg-[#F8FDFB] flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl"
      >
        <div className="mb-8 text-center">
          <Badge variant="teal" className="mb-4">Passo final • Personalização</Badge>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">Quase lá, Doutor(a)!</h1>
          <p className="text-gray-400 font-medium text-sm mt-1">
            Personalize seu painel com suas informações profissionais
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in fade-in slide-in-from-top-1">
            <AlertCircle size={18} />
            <p className="text-xs font-bold">{error}</p>
          </div>
        )}

        <Card className="p-8 shadow-2xl shadow-teal-500/5">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Seu Nome Completo</label>
                <div className="relative">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input 
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                    placeholder="Ex: Dr. Ricardo Silva"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Especialidade Principal</label>
                <div className="relative">
                  <Briefcase size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <select 
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm appearance-none cursor-pointer"
                    value={formData.specialty}
                    onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                  >
                    <option value="">Selecione...</option>
                    <option value="Ortodontia">Ortodontia</option>
                    <option value="Implantodontia">Implantodontia</option>
                    <option value="Endodontia">Endodontia</option>
                    <option value="Periodontia">Periodontia</option>
                    <option value="Odontopediatria">Odontopediatria</option>
                    <option value="Estética">Estética</option>
                    <option value="Clínico Geral">Clínico Geral</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Número do CRO</label>
                <div className="relative">
                  <ClipboardList size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input 
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                    placeholder="Ex: 12345/MG"
                    value={formData.cro}
                    onChange={(e) => setFormData({...formData, cro: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Nome do Consultório</label>
                <div className="relative">
                  <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input 
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                    placeholder="Ex: Clínica Sorriso"
                    value={formData.clinicName}
                    onChange={(e) => setFormData({...formData, clinicName: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <Button type="submit" variant="teal" className="w-full py-4 justify-center shadow-xl shadow-teal-100 group">
                Concluir e Acessar Dashboard
                <CheckCircle2 size={18} className="ml-2 group-hover:scale-110 transition-transform" />
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}
