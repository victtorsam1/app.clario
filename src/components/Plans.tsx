import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button, Card, Badge } from './UI';
import { useApp } from '../context/AppContext';
import { Check, Zap, Shield, Star, Crown, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export function Plans() {
  const { userProfile, updateProfile } = useApp();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'annual'>('quarterly');
  const [isUpdating, setIsUpdating] = useState(false);

  // Default to starter if not set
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
    <div className="space-y-10 pb-20">
      <section>
        <div className="max-w-xl mb-8">
          <Badge variant="teal" className="mb-3">Configurações de Conta ⚡</Badge>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight">
            Minha <span className="text-teal-600">Assinatura</span>
          </h1>
          <p className="text-gray-500 font-medium text-lg mt-2 tracking-tight">Consulte seu plano atual e explore novas possibilidades para sua clínica.</p>
        </div>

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
                <Badge variant="teal" className="mb-2 bg-teal-100 text-teal-700 border-none font-black py-1 px-4">PLANO ATIVO</Badge>
                <h2 className="text-3xl font-black text-gray-900 mb-2">Clario.app {plans.find(p => p.id === currentPlanId)?.name}</h2>
                <p className="text-gray-500 font-medium max-w-md">{plans.find(p => p.id === currentPlanId)?.description}</p>
                <div className="mt-4 flex items-center gap-4 text-xs font-black text-gray-400 uppercase tracking-widest">
                  <span className="flex items-center gap-1.5"><Shield size={14} className="text-teal-500" /> Renovação automática</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-teal-500" /> Ativo e Seguro</span>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50/50 p-6 rounded-3xl border border-gray-100 min-w-[240px] text-center lg:text-right">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Valor da Assinatura</p>
              <div className="flex items-baseline justify-center lg:justify-end gap-1">
                <span className="text-4xl font-black text-gray-900">R$ {plans.find(p => p.id === currentPlanId)?.price}</span>
                <span className="text-gray-400 text-sm font-bold">/{billingCycle === 'monthly' ? 'mês' : billingCycle === 'quarterly' ? 'trim.' : 'ano'}</span>
              </div>
              <p className="text-[10px] font-bold text-teal-600 mt-2 italic">Próxima cobrança em 30 dias</p>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-10 border-t border-gray-100">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-xl">
            <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
              Deseja fazer um <span className="text-teal-600">Upgrade</span>?
            </h2>
            <p className="text-gray-500 font-medium text-sm mt-2 tracking-tight">Explore outros planos e migre com apenas um clique para desbloquear novos recursos.</p>
          </div>
          
          <div className="bg-gray-100 p-1.5 rounded-2xl flex gap-1 self-start">
            {(['monthly', 'quarterly', 'annual'] as const).map((cycle) => (
              <button
                key={cycle}
                onClick={() => setBillingCycle(cycle)}
                className={`px-6 py-2.5 rounded-xl text-xs font-black transition-all ${
                  billingCycle === cycle 
                    ? 'bg-white text-teal-600 shadow-sm' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {cycle === 'monthly' ? 'Mensal' : cycle === 'quarterly' ? 'Trimestral' : 'Anual'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan) => {
            const isCurrent = currentPlanId === plan.id;
            
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`relative flex flex-col h-full ${isCurrent ? 'opacity-50 grayscale pointer-events-none' : ''}`}
              >
                {!isCurrent && plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                    <Badge variant="teal" className="px-6 py-2 shadow-2xl shadow-teal-500/20 flex items-center gap-2 border border-teal-200 bg-teal-500 text-white rounded-full">
                      <Sparkles size={14} fill="currentColor" /> MAIS ESCOLHIDO
                    </Badge>
                  </div>
                )}

                <Card className={`p-8 h-full flex flex-col border-2 transition-all duration-500 ${
                  isCurrent 
                    ? 'border-gray-200 z-10' 
                    : 'border-gray-100 hover:border-teal-200 hover:shadow-xl shadow-sm z-10'
                }`}>
                  
                  <div className="mb-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${plan.popular ? 'bg-teal-50 text-teal-600' : 'bg-gray-50 text-gray-400'}`}>
                      {React.cloneElement(plan.icon as any, { size: 32 })}
                    </div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">{plan.name}</h3>
                    <p className="text-gray-500 text-sm font-medium leading-relaxed min-h-[40px]">{plan.description}</p>
                  </div>

                  <div className="mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black text-gray-900">R$ {plan.price}</span>
                      <span className="text-gray-400 text-sm font-bold">
                        {billingCycle === 'monthly' ? '/mês' : billingCycle === 'quarterly' ? '/trim.' : '/ano'}
                      </span>
                    </div>
                    {plan.monthlyEquivalent && (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-teal-600 text-[11px] font-black uppercase tracking-widest bg-teal-50 px-2 py-0.5 rounded-md">
                          R$ {plan.monthlyEquivalent}/mês
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-4 mb-10 text-left">
                    {plan.features.map((feature, i) => (
                      <div key={i} className="flex items-start gap-3 group">
                        <div className="w-5 h-5 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 mt-0.5 shrink-0">
                          <Check size={12} strokeWidth={4} />
                        </div>
                        <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900 transition-colors leading-snug">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <Button 
                    variant={isCurrent ? 'outline' : (plan.popular ? 'teal' : 'outline')} 
                    disabled={isCurrent || isUpdating}
                    onClick={() => handleUpdatePlan(plan.id)}
                    className={`w-full py-6 rounded-2xl justify-center group font-black text-lg shadow-xl ${
                      isCurrent ? 'border-gray-200 text-gray-300 cursor-default' : (plan.popular ? 'shadow-teal-100' : 'border-gray-200')
                    }`}
                  >
                    {isCurrent ? 'Plano Ativado' : (isUpdating ? 'Processando...' : `Migrar para ${plan.name}`)}
                    {!isCurrent && <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />}
                  </Button>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>

      <div className="flex flex-wrap justify-center items-center gap-8 py-8 px-6 bg-white border border-gray-100 rounded-[32px] shadow-sm">
        {[
          { label: 'Sem fidelidade', icon: <Shield size={16} /> },
          { label: 'Ativação imediata', icon: <Zap size={16} /> },
          { label: '7 dias de teste grátis', icon: <CheckCircle2 size={16} /> },
          { label: 'Implantação gratuita', icon: <Sparkles size={16} /> }
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-widest">
            <span className="text-teal-500">{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
        <div className="space-y-4">
          <h4 className="font-display font-black text-gray-900 tracking-tight">Dúvidas sobre os planos?</h4>
          <div className="space-y-3">
            {[
              { q: 'Posso mudar de plano depois?', a: 'Sim, você pode fazer upgrade ou downgrade a qualquer momento direto pelo painel.' },
              { q: 'Tenho suporte prioritário?', a: 'Os planos Trimestral e Anual contam com suporte VIP via WhatsApp com resposta em até 1h.' },
              { q: 'Como funciona o teste grátis?', a: 'Você tem 14 dias para usar o sistema completo. Não pedimos cartão de crédito.' }
            ].map((faq, i) => (
              <div key={i} className="p-4 bg-white border border-gray-100 rounded-2xl">
                <p className="text-sm font-black text-gray-800 mb-1">{faq.q}</p>
                <p className="text-xs text-gray-400 font-medium">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-teal-50 p-8 rounded-[32px] border border-teal-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center text-3xl mb-6 shadow-sm">
            🛡️
          </div>
          <h4 className="font-display font-black text-gray-900 mb-2">Garantia de Satisfação</h4>
          <p className="text-gray-500 font-medium text-sm mb-6 max-w-xs">
            Se dentro de 7 dias você não estiver satisfeito com o Clario.app, devolvemos seu dinheiro sem perguntas.
          </p>
          <Button variant="outline" className="border-teal-200 text-teal-700 bg-white hover:bg-teal-50">
            Falar com um Especialista
          </Button>
        </div>
      </div>
    </div>
  );
}
