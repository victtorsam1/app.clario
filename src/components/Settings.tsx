import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, Card, Badge, Input, Select, cn } from './UI';
import { useApp } from '../context/AppContext';
import { 
  User, 
  Building2, 
  Briefcase, 
  ClipboardList, 
  CreditCard, 
  Save, 
  Zap, 
  Crown, 
  Star, 
  Shield, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  Check
} from 'lucide-react';

export function Settings() {
  const { userProfile, updateProfile } = useApp();
  const [activeTab, setActiveTab] = useState<'profile' | 'plans'>('profile');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'annual'>('quarterly');
  const [isUpdating, setIsUpdating] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [profileData, setProfileData] = useState({
    name: userProfile?.name || '',
    specialty: userProfile?.specialty || '',
    cro: userProfile?.cro || '',
    clinicName: userProfile?.clinicName || ''
  });

  // Sync profile data if userProfile updates
  React.useEffect(() => {
    if (userProfile && !profileData.name && !profileData.clinicName) {
      setProfileData({
        name: userProfile.name || '',
        specialty: userProfile.specialty || '',
        cro: userProfile.cro || '',
        clinicName: userProfile.clinicName || ''
      });
    }
  }, [userProfile]);

  const currentPlanId = userProfile?.planId || 'starter';

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      price: 197,
      description: 'Ideal para quem busca organizar a casa e parar de perder tempo.',
      icon: <Zap className="text-teal-500" />,
      features: [
        'Reduza faltas com confirmações automáticas',
        'Agenda inteligente com múltiplos filtros',
        'Cadastro completo e seguro de pacientes',
        'Prontuário digital clínico simplificado',
        'Suporte especializado via chat'
      ],
      result: 'Organização imediata do consultório'
    },
    {
      id: 'profissional',
      name: 'Profissional',
      price: 497,
      monthlyEquivalent: 166,
      description: 'A solução completa para clínicas que querem escalar e lucrar mais.',
      popular: true,
      icon: <Crown className="text-teal-500" />,
      features: [
        'Tudo do plano Starter',
        'Saiba exatamente quanto sua clínica lucra',
        'Recupere pacientes que não fecharam orçamento',
        'Emissão de orçamentos ultra-rápida',
        'Gestão de estoque com alertas inteligentes',
        'Suporte Prioritário VIP'
      ],
      result: 'Mais pacientes fechando e menos dinheiro perdido'
    },
    {
      id: 'elite',
      name: 'Elite',
      price: 2490,
      monthlyEquivalent: 207,
      description: 'Controle absoluto e inteligência estratégica para grandes operações.',
      icon: <Star className="text-teal-500" />,
      features: [
        'Tudo do plano Profissional',
        'Gestão centralizada de múltiplas clínicas',
        'Insights inteligentes de crescimento',
        'Treinamento de implantação (Valor R$ 497 incluso)',
        'API para integrações personalizadas',
        'Consultoria de processos periódica'
      ],
      result: 'Controle total e crescimento previsível da clínica'
    }
  ];

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    // Simulate API call
    setTimeout(() => {
      updateProfile({ ...userProfile, ...profileData } as any);
      setIsUpdating(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 600);
  };

  const handleUpdatePlan = (planId: any) => {
    if (!userProfile) return;
    setIsUpdating(true);
    setTimeout(() => {
      updateProfile({ ...userProfile, planId });
      setIsUpdating(false);
      alert(`Migração para o plano ${planId.toUpperCase()} realizada com sucesso!`);
    }, 1000);
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl">
          <Badge variant="teal" className="mb-3">Configurações do Sistema ⚡</Badge>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">
            Gerencie sua <span className="text-teal-600">Clínica</span>
          </h1>
          <p className="text-gray-500 font-medium text-lg mt-2 tracking-tight">Ajuste seus dados profissionais e gerencie sua assinatura.</p>
        </div>

        <div className="bg-gray-100 p-1 rounded-xl md:rounded-2xl flex gap-1 self-start w-full md:w-auto overflow-x-auto scrollbar-hide">
          <button
            onClick={() => setActiveTab('profile')}
            className={cn(
              "flex-1 md:flex-none px-4 md:px-6 py-2 md:py-2.5 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black transition-all flex items-center justify-center gap-2 whitespace-nowrap",
              activeTab === 'profile' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <User size={14} /> Dados da Clínica
          </button>
          <button
            onClick={() => setActiveTab('plans')}
            className={cn(
              "flex-1 md:flex-none px-4 md:px-6 py-2 md:py-2.5 rounded-lg md:rounded-xl text-[10px] md:text-xs font-black transition-all flex items-center justify-center gap-2 whitespace-nowrap",
              activeTab === 'plans' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
            )}
          >
            <CreditCard size={14} /> Minha Assinatura
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'profile' ? (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <Card className="p-4 md:p-8 max-w-2xl">
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                <div className="bg-teal-50/50 p-4 md:p-6 rounded-[24px] md:rounded-[32px] border border-teal-100 mb-6 md:mb-8 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4">
                  <div className="w-12 h-12 md:w-16 md:h-16 bg-white rounded-2xl md:rounded-3xl flex items-center justify-center text-xl md:text-2xl shadow-sm border border-teal-100 shrink-0">
                    🏥
                  </div>
                  <div>
                    <h3 className="font-display font-black text-gray-900 text-sm md:text-base">Identidade Visual e Clínica</h3>
                    <p className="text-[10px] md:text-xs text-gray-500 font-medium">Esses dados aparecerão em seus documentos e orçamentos.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Seu Nome Completo</label>
                    <div className="relative">
                      <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                      <input 
                        required
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                        value={profileData.name}
                        onChange={(e) => setProfileData({...profileData, name: e.target.value})}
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
                        value={profileData.specialty}
                        onChange={(e) => setProfileData({...profileData, specialty: e.target.value})}
                      >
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
                        value={profileData.cro}
                        onChange={(e) => setProfileData({...profileData, cro: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Nome do Consultório</label>
                    <div className="relative">
                      <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                      <input 
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                        value={profileData.clinicName}
                        onChange={(e) => setProfileData({...profileData, clinicName: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                  <div>
                    <AnimatePresence>
                      {saveSuccess && (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          className="flex items-center gap-2 text-teal-600 font-bold text-xs"
                        >
                          <CheckCircle2 size={16} /> Configurações salvas!
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <Button 
                    type="submit" 
                    variant="teal" 
                    disabled={isUpdating}
                    className="px-10 py-4 shadow-xl shadow-teal-100 disabled:opacity-50"
                  >
                    {isUpdating ? (
                      <>Processando...</>
                    ) : (
                      <>
                        <Save size={18} className="mr-2" /> Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            key="plans"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-10"
          >
            {/* Current Active Plan Banner */}
            <div className="bg-white border-2 border-teal-500 rounded-[40px] p-8 md:p-12 shadow-2xl shadow-teal-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-teal-50 rounded-full translate-x-1/2 -translate-y-1/2 -z-10" />
              <div className="absolute bottom-0 right-10 w-32 h-32 bg-teal-100 rounded-full translate-y-1/2 -z-10 opacity-50" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="flex items-start gap-6">
                  <div className="w-20 h-20 bg-teal-600 rounded-3xl flex items-center justify-center text-white shadow-xl shadow-teal-200 shrink-0">
                    {React.cloneElement(plans.find(p => p.id === currentPlanId)?.icon as any, { size: 40, className: "text-white" })}
                  </div>
                  <div>
                    <Badge variant="teal" className="mb-2 bg-teal-100 text-teal-700 border-none font-black py-1 px-4">Sua Assinatura Atual</Badge>
                    <h2 className="text-3xl font-black text-gray-900 mb-2">Clario.app {plans.find(p => p.id === currentPlanId)?.name}</h2>
                    <p className="text-gray-500 font-medium max-w-md">{plans.find(p => p.id === currentPlanId)?.description}</p>
                    <div className="mt-4 flex items-center gap-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                      <span className="flex items-center gap-1.5"><Shield size={14} className="text-teal-500" /> Renovação automática ativa</span>
                      <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-teal-500" /> Cobrança em Dia</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 min-w-[240px] text-center lg:text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Status da Conta</p>
                  <div className="flex items-baseline justify-center lg:justify-end gap-1">
                    <span className="text-4xl font-black text-teal-600 uppercase italic tracking-tighter">Ativo</span>
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest leading-none">Acesso ilimitado liberado</p>
                </div>
              </div>
            </div>

            <section className="pt-10 border-t border-gray-100">
              <div className="bg-teal-50/30 border border-teal-100 rounded-[32px] p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="max-w-xl text-center md:text-left">
                  <Badge variant="teal" className="mb-4">Quer evoluir sua clínica?</Badge>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
                    🚀 Deseja fazer um <span className="text-teal-600">Upgrade</span> Estratégico?
                  </h2>
                  <p className="text-gray-500 font-medium text-sm mt-3 tracking-tight leading-relaxed">
                    Nossos planos superiores oferecem ferramentas avançadas de inteligência, controle de múltiplas unidades e consultoria especializada. Fale com um de nossos consultores para encontrar a melhor configuração para sua escala.
                  </p>
                </div>

                <div className="shrink-0">
                  <Button 
                    variant="teal" 
                    className="py-6 px-10 rounded-2xl justify-center group font-black text-lg shadow-xl shadow-teal-100"
                    onClick={() => {
                      const msg = `Olá! Gostaria de consultar as opções de upgrade para minha clínica no Clario.app. Atualmente uso o plano ${currentPlanId.toUpperCase()}.`;
                      window.open(`https://wa.me/5511999999999?text=${encodeURIComponent(msg)}`, '_blank');
                    }}
                  >
                    Falar com Suporte
                    <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <div className="p-6 bg-white border border-gray-100 rounded-3xl">
                  <h4 className="text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                    <Sparkles size={16} className="text-teal-500" /> Benefícios do Upgrade
                  </h4>
                  <ul className="space-y-2">
                    <li className="text-xs text-gray-500 font-medium flex items-center gap-2">
                      <Check size={12} className="text-teal-500" /> Relatórios de BI avançados
                    </li>
                    <li className="text-xs text-gray-500 font-medium flex items-center gap-2">
                      <Check size={12} className="text-teal-500" /> Suporte prioritário via WhatsApp
                    </li>
                  </ul>
                </div>
                <div className="p-6 bg-white border border-gray-100 rounded-3xl">
                  <h4 className="text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                    <Shield size={16} className="text-teal-500" /> Segurança Transparente
                  </h4>
                  <p className="text-xs text-gray-500 font-medium leading-relaxed">
                    Qualquer alteração de plano é feita de forma assistida por nossa equipe de sucesso do cliente para garantir a melhor transição dos seus dados.
                  </p>
                </div>
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
