import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Users, 
  Calendar, 
  BarChart3, 
  ChevronDown, 
  ArrowRight, 
  Star,
  MessageSquare,
  Lock,
  Clock,
  Layout,
  DollarSign,
  TrendingUp,
  Smartphone,
  MousePointer2,
  Bell,
  Check,
  Crown,
  Sparkles,
  Shield
} from 'lucide-react';
import { Button } from './UI';

interface LandingPageProps {
  onEnterApp: (mode?: 'login' | 'signup') => void;
}

export function LandingPage({ onEnterApp }: LandingPageProps) {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [showNotification, setShowNotification] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowNotification(prev => (prev + 1) % 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const notifications = [
    { title: "PIX Recebido", desc: "R$ 450,00 - Ana Martins", icon: "💰", color: "bg-green-50" },
    { title: "Cliente Confirmado", desc: "João Pedro - 14:30", icon: "✅", color: "bg-blue-50" },
    { title: "Mensagem Enviada", desc: "Lembrete WhatsApp enviado", icon: "📱", color: "bg-teal-50" },
  ];

  const features = [
    {
      icon: <Calendar className="text-teal-400" />,
      title: "Agenda Inteligente",
      description: "Organize seus horários com arraste e solte, lembretes automáticos via WhatsApp e lista de espera inteligente."
    },
    {
      icon: <Users className="text-teal-400" />,
      title: "Prontuário Digital",
      description: "Histórico completo do paciente, anamnese personalizada e galeria de fotos com evolução do tratamento."
    },
    {
      icon: <BarChart3 className="text-teal-400" />,
      title: "Gestão Financeira",
      description: "Fluxo de caixa, controle de parcelamentos e emissão de orçamentos em segundos. Tenha o lucro real na mão."
    },
    {
      icon: <Zap className="text-teal-400" />,
      title: "Faturamento Otimizado",
      description: "Reduza a inadimplência com nosso sistema de cobrança ativa e lembretes de vencimento para leads e pacientes."
    }
  ];

  const faqs = [
    {
      q: "Meus dados estarão seguros?",
      a: "Absolutamente. Utilizamos criptografia de ponta a ponta e backups diários em servidores de alta disponibilidade. Seus dados e de seus pacientes são sua prioridade número um."
    },
    {
      q: "É difícil migrar de outro sistema?",
      a: "De forma alguma! Nossa equipe de suporte faz a importação dos seus dados gratuitamente em até 72 horas para que você não perca seu histórico."
    },
    {
      q: "O sistema funciona no celular?",
      a: "Sim, o Clario é 100% responsivo e funciona perfeitamente em tablets e smartphones, permitindo que você gerencie sua clínica de qualquer lugar."
    },
    {
      q: "Posso cancelar a qualquer momento?",
      a: "Sim. Não trabalhamos com contratos de fidelidade. Você paga mensalmente e pode cancelar quando desejar, sem multas ou burocracia."
    }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-teal-100 selection:text-teal-900 overflow-x-hidden font-sans">
      {/* Floating Success Notifications */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={showNotification}
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          className="fixed bottom-8 right-8 z-[100] bg-white border border-gray-100 p-4 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex items-center gap-4 max-w-xs pointer-events-none"
        >
          <div className={`w-12 h-12 ${notifications[showNotification].color} rounded-2xl flex items-center justify-center text-xl`}>
            {notifications[showNotification].icon}
          </div>
          <div>
            <div className="text-sm font-black text-gray-800">{notifications[showNotification].title}</div>
            <div className="text-xs text-gray-500 font-medium">{notifications[showNotification].desc}</div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 md:h-20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-teal-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg shadow-teal-200">
              <Layout className="text-white" size={16} />
            </div>
            <span className="font-display font-extrabold text-xl md:text-2xl tracking-tighter text-gray-900">
              Clario<span className="text-teal-600">.app</span>
            </span>
          </div>
          
          <div className="hidden lg:flex items-center gap-8">
            <a href="#features" className="text-sm font-bold text-gray-500 hover:text-teal-600 transition-colors">Funcionalidades</a>
            <a href="#dashboard" className="text-sm font-bold text-gray-500 hover:text-teal-600 transition-colors">Performance</a>
            <a href="#faq" className="text-sm font-bold text-gray-500 hover:text-teal-600 transition-colors">Dúvidas</a>
            <a href="#pricing" className="text-sm font-bold text-gray-500 hover:text-teal-600 transition-colors">Planos</a>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            <button onClick={() => onEnterApp('login')} className="text-xs md:text-sm font-bold text-gray-600 hover:text-teal-600 transition-all font-sans">Entrar</button>
            <Button variant="teal" onClick={() => onEnterApp('signup')} className="px-4 md:px-6 py-2 md:py-2.5 text-xs md:text-sm rounded-full shadow-lg shadow-teal-100">
              Criar Conta
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 md:pt-40 pb-16 md:pb-24 overflow-hidden">
        {/* Animated Background Gradients - Light & Airy */}
        <div className="absolute top-0 right-0 w-2/3 h-full bg-linear-to-bl from-teal-50/50 via-white to-transparent -skew-x-12 translate-x-1/4 pointer-events-none" />
        <div className="absolute top-1/4 left-0 w-64 h-64 bg-coral-50/30 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-100 px-3 py-1 rounded-full text-teal-700 text-[9px] md:text-[10px] uppercase font-extrabold tracking-widest mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
              O sistema nº1 para clínicas lucrativas
            </div>
            
            <h1 className="font-display font-black text-4xl md:text-5xl lg:text-7xl text-gray-900 leading-[1.05] tracking-tight mb-6 md:mb-8">
              A melhor gestão para sua clínica <span className="text-teal-600 relative inline-block">
                Odontológica.
                <svg className="absolute -bottom-1 md:-bottom-2 left-0 w-full h-2 md:h-3 text-teal-200 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
                </svg>
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-500 leading-relaxed mb-8 md:mb-10 max-w-lg mx-auto lg:mx-0">
              Software de gestão odontológica completo, simples e focado em aumentar seu lucro através da <span className="text-gray-900 font-bold underline decoration-teal-400/50 underline-offset-4 tracking-tight">automação inteligente.</span>
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Button onClick={() => onEnterApp('signup')} className="w-full sm:w-auto h-14 md:h-16 px-8 md:px-10 text-base md:text-lg rounded-full shadow-2xl shadow-teal-200 group">
                Teste Grátis Agora 
                <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <div className="flex -space-x-3 items-center">
                {[1, 2, 3, 4].map(i => (
                  <img 
                    key={i} 
                    src={`https://picsum.photos/seed/dentist_profile_${i}/100/100`} 
                    alt="User" 
                    className="w-10 h-10 rounded-full border-2 border-white ring-1 ring-gray-100 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ))}
                <div className="pl-6">
                  <div className="flex text-amber-400 mb-0.5">
                    {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Aumente sua rentabilidade</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotateY: 5 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex justify-center lg:justify-end"
          >
            {/* Background Decorative Rings */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] bg-radial from-teal-400/20 to-transparent blur-3xl -z-10" />
            
            {/* Notebook Mockup Wrapper */}
            <div className="relative w-full max-w-[640px] transform group">
              {/* Notebook Screen */}
              <div className="relative bg-gray-900 rounded-t-2xl p-2 pb-0 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-x-[12px] border-t-[12px] border-gray-800">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-700 rounded-full mt-1 z-30" />
                
                {/* Screen Content */}
                <div className="bg-gray-50 rounded-t-lg overflow-hidden aspect-[16/10] relative font-sans">
                  {/* App Header */}
                  <div className="h-10 bg-white border-b border-gray-100 flex items-center justify-between px-4">
                    <div className="flex gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-red-400" />
                      <div className="w-2 h-2 rounded-full bg-amber-400" />
                      <div className="w-2 h-2 rounded-full bg-green-400" />
                    </div>
                    <div className="bg-gray-50 border border-gray-100 px-3 py-1 rounded text-[8px] font-bold text-gray-400 flex items-center gap-2">
                       <Lock size={8} /> clario.com.br/dashboard
                    </div>
                    <div className="w-8 h-8 rounded-full bg-teal-50" />
                  </div>

                  <div className="flex h-full">
                    {/* Sidebar Mock */}
                    <div className="w-16 bg-white border-r border-gray-100 p-2 flex flex-col gap-4">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className={`w-full h-8 rounded-lg ${i === 1 ? 'bg-teal-50 text-teal-600' : 'bg-gray-50 text-gray-300'} flex items-center justify-center`}>
                          {i === 1 && <Layout size={14} />}
                          {i === 2 && <Calendar size={14} />}
                          {i === 3 && <Users size={14} />}
                          {i === 4 && <BarChart3 size={14} />}
                          {i === 5 && <Bell size={14} />}
                        </div>
                      ))}
                    </div>

                    {/* Main Content Mock */}
                    <div className="flex-1 p-4 overflow-hidden">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-gray-900 font-black text-xs uppercase tracking-widest">Painel de Controle</h4>
                        <div className="text-[9px] font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-full flex items-center gap-1">
                          <div className="w-1 h-1 rounded-full bg-teal-500 animate-pulse" /> Live Now
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3 mb-6">
                        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                          <p className="text-[7px] text-gray-400 font-bold uppercase mb-1">Faturamento Hoje</p>
                          <p className="text-sm font-black text-gray-900">R$ 5.450</p>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                          <p className="text-[7px] text-gray-400 font-bold uppercase mb-1">Novas Consultas</p>
                          <p className="text-sm font-black text-gray-900">08</p>
                        </div>
                        <div className="bg-teal-600 p-3 rounded-xl shadow-lg shadow-teal-100 text-white">
                          <p className="text-[7px] opacity-70 font-bold uppercase mb-1">Conversão</p>
                          <p className="text-sm font-black">94%</p>
                        </div>
                      </div>

                      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm relative">
                        <div className="flex justify-between items-center mb-4">
                          <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Receita Semanal</p>
                          <TrendingUp size={10} className="text-teal-500" />
                        </div>
                        <div className="h-20 flex items-end gap-1.5 px-1">
                          {[30, 50, 40, 70, 60, 90, 80, 100, 85, 95].map((h, i) => (
                            <div key={i} className={`flex-1 rounded-t-sm ${i === 9 ? 'bg-teal-600' : 'bg-teal-100 hover:bg-teal-200'}`} style={{ height: `${h}%` }} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notebook Base */}
              <div className="relative h-4 bg-gray-700 rounded-b-xl border-x-4 border-b-4 border-gray-800 shadow-[0_15px_30px_rgba(0,0,0,0.4)]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-1 bg-gray-900 rounded-b-xl opacity-40" />
              </div>
            </div>
            
            {/* External Floating UI Elements */}
            <motion.div 
              animate={{ y: [0, -10, 0], x: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -top-6 left-0 bg-white p-3 rounded-2xl shadow-2xl border border-gray-50 flex items-center gap-3 backdrop-blur-xl z-20 scale-90"
            >
              <div className="w-8 h-8 bg-teal-50 rounded-lg flex items-center justify-center text-teal-600 shadow-sm">
                🚀
              </div>
              <div>
                <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Performance</div>
                <div className="text-[11px] font-bold text-gray-800">+35% Lucro</div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, 10, 0], x: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
              className="absolute top-10 -right-4 bg-white p-3 rounded-2xl shadow-2xl border border-gray-50 flex items-center gap-3 backdrop-blur-xl z-20 scale-90"
            >
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center text-green-600 shadow-sm">
                💰
              </div>
              <div>
                <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Check-out</div>
                <div className="text-[11px] font-bold text-gray-800">PIX Pago</div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [10, 0, 10] }}
              transition={{ repeat: Infinity, duration: 6, ease: "easeInOut", delay: 0.5 }}
              className="absolute -bottom-10 left-10 bg-white p-3 rounded-2xl shadow-2xl border border-gray-50 flex items-center gap-3 backdrop-blur-xl z-20 scale-90"
            >
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 shadow-sm">
                📱
              </div>
              <div>
                <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Automação</div>
                <div className="text-[11px] font-bold text-gray-800">WhatsApp OK</div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ x: [-3, 3, -3], y: [-5, 5, -5] }}
              transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 2 }}
              className="absolute bottom-10 -right-10 bg-white p-3 rounded-2xl shadow-2xl border border-gray-50 flex items-center gap-3 backdrop-blur-xl z-20 scale-90"
            >
              <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 shadow-sm">
                🏆
              </div>
              <div>
                <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Objetivo</div>
                <div className="text-[11px] font-bold text-gray-800">Meta Batida</div>
              </div>
            </motion.div>

            <motion.div 
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 1.5 }}
              className="absolute top-1/2 -left-20 -translate-y-1/2 bg-white p-3 rounded-2xl shadow-2xl border border-gray-50 flex items-center gap-3 backdrop-blur-xl z-20 scale-90"
            >
              <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 shadow-sm">
                👥
              </div>
              <div>
                <div className="text-[8px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Crescimento</div>
                <div className="text-[11px] font-bold text-gray-800">+1 Paciente</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="py-12 border-y border-gray-50 bg-gray-50/30">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em] mb-8">Tecnologia Certificada e Confiável</p>
          <div className="flex flex-wrap justify-center items-center gap-8 md:gap-20 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            {['GlobalSmile', 'ClinicalPro', 'DentAcademy', 'ODONTO+'].map(logo => (
              <span key={logo} className="font-display font-black text-2xl tracking-tighter text-gray-900">{logo}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-20 text-center mx-auto">
            <h2 className="font-display font-black text-4xl mb-6 leading-tight">
              Tudo o que sua clínica precisa em <span className="text-teal-600 underline underline-offset-8 decoration-teal-400/30">um só lugar.</span>
            </h2>
            <p className="text-gray-500 text-lg">
              Desenhamos o Clario focando na simplicidade e na velocidade. Gestão completa sem complicações.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                className="p-8 rounded-[32px] bg-gray-50 border border-transparent hover:bg-white hover:border-teal-100 hover:shadow-2xl hover:shadow-teal-100/30 transition-all group"
              >
                <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                  {React.cloneElement(f.icon as any, { size: 28 })}
                </div>
                <h3 className="font-display font-bold text-xl text-gray-900 mb-4 tracking-tight">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Dashboard Section - Light & Powerful */}
      <section id="dashboard" className="py-32 bg-white relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full bg-linear-to-bl from-teal-50/30 to-transparent -z-10" />
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-teal-50 blur-[120px] rounded-full -z-10" />

        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                className="bg-white border border-gray-100 p-8 rounded-[48px] shadow-[0_40px_80px_-20px_rgba(45,115,115,0.1)] relative"
              >
                <div className="flex justify-between items-center mb-10">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-teal-100">
                      <BarChart3 size={24} />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-gray-900">Dashboard Live</h3>
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Atualizado agora</p>
                    </div>
                  </div>
                  <div className="bg-green-50 text-green-600 px-4 py-2 rounded-full text-xs font-black flex items-center gap-2 animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-green-500" /> +R$ 24k ESTE MÊS
                  </div>
                </div>

                <div className="h-48 flex items-end gap-3 mb-12 border-b border-gray-50 pb-6 px-2">
                  {[40, 65, 35, 85, 55, 95, 75, 100].map((h, i) => (
                    <motion.div 
                      key={i}
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      transition={{ delay: i * 0.1, duration: 0.8, ease: "easeOut" }}
                      className={`flex-1 rounded-t-xl relative group ${i === 7 ? 'bg-teal-600' : 'bg-teal-100'} hover:bg-teal-500 transition-colors`}
                    >
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                        R$ {(h * 240).toLocaleString()}
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "PIX Recebidos", val: "142", icon: "💰", color: "text-green-600" },
                    { label: "Novos Pacientes", val: "+28", icon: "👤", color: "text-blue-600" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-gray-50/50 p-4 rounded-3xl border border-gray-50">
                      <div className="text-xl mb-1">{stat.icon}</div>
                      <div className="text-2xl font-display font-black text-gray-900">{stat.val}</div>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{stat.label}</div>
                    </div>
                  ))}
                </div>

                {/* Floating Decoration */}
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="absolute -top-10 -right-10 w-24 h-24 border-2 border-dashed border-teal-200 rounded-full -z-10"
                />
              </motion.div>
            </div>

            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 bg-teal-50 px-4 py-1.5 rounded-full text-teal-600 text-[11px] uppercase font-black tracking-[0.2em] mb-8">
                🚀 Transparência & Lucro
              </div>
              <h2 className="font-display font-black text-4xl md:text-6xl mb-8 leading-tight text-gray-900">
                Visualize seu lucro em <span className="text-teal-600">Tempo Real.</span>
              </h2>
              <p className="text-gray-500 text-xl leading-relaxed mb-10">
                Chega de se perder em papéis ou planilhas confusas. O Clario centraliza toda a inteligência do seu consultório em telas bonitas e fáceis de entender.
              </p>
              
              <ul className="space-y-6">
                {[
                  "Recebimentos automáticos via PIX com baixa no sistema.",
                  "Status de agendamento atualizado por WhatsApp.",
                  "Relatórios de lucratividade prontos em um clique."
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 group">
                    <div className="w-8 h-8 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                      <Check size={16} strokeWidth={3} />
                    </div>
                    <span className="text-gray-700 font-bold text-lg">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-32 bg-gray-50">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display font-black text-4xl mb-6 leading-tight">Dúvidas Frequentes</h2>
            <p className="text-gray-500">Tudo o que você precisa saber antes de transformar sua clínica.</p>
          </div>
          
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={i} 
                className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <button 
                  onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-7 text-left"
                >
                  <span className="font-bold text-gray-800 text-lg">{faq.q}</span>
                  <div className={`transition-transform duration-300 w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center ${activeFaq === i ? 'rotate-180 bg-teal-50 text-teal-600' : ''}`}>
                    <ChevronDown size={20} />
                  </div>
                </button>
                <AnimatePresence>
                  {activeFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-7 pb-7 text-gray-500 leading-relaxed border-t border-gray-50 pt-5 font-medium">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
          
          <div className="mt-12 p-10 bg-white rounded-[40px] border border-gray-100 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-6 text-center md:text-left">
              <div className="w-16 h-16 bg-teal-50 rounded-[20px] flex items-center justify-center text-teal-600 shadow-inner text-3xl">
                💬
              </div>
              <div>
                <p className="font-black text-gray-900 text-lg">Ainda tem dúvidas?</p>
                <p className="text-gray-500 font-medium">Fale agora com nosso time via WhatsApp.</p>
              </div>
            </div>
            <Button variant="teal" onClick={() => window.open('https://wa.me/#', '_blank')} className="rounded-full px-10 py-4 w-full md:w-auto h-auto text-lg shadow-xl shadow-teal-100">
              Conversar Agora
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 bg-white relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-teal-100/20 blur-[100px] rounded-full -z-10" />
        
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <div className="inline-flex items-center gap-2 bg-teal-50 px-4 py-1.5 rounded-full text-teal-600 text-[11px] uppercase font-black tracking-[0.2em] mb-6 border border-teal-100">
              💎 Condição especial para novos clientes
            </div>
            <h2 className="font-display font-black text-4xl md:text-6xl mb-8 leading-tight text-gray-900 tracking-tight">
              Investimento que se paga <br className="hidden md:block" /> com <span className="text-teal-600">uma única</span> consulta.
            </h2>
            <p className="text-gray-500 text-xl max-w-2xl mx-auto leading-relaxed">
              Software de gestão não deve ser custo, mas sim um gerador de resultados. Escolha o plano que vai transformar sua clínica hoje.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative items-stretch mt-12 md:mt-0">
            {/* Starter Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all h-full flex flex-col group"
            >
              <div className="mb-8">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 mb-6 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                  <Zap size={24} />
                </div>
                <h3 className="font-display font-black text-2xl text-gray-900 mb-2">Starter</h3>
                <p className="text-gray-400 text-sm font-medium leading-relaxed">Ideal para quem busca organizar a casa e parar de perder tempo.</p>
              </div>
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-gray-900">R$ 197</span>
                  <span className="text-gray-400 text-sm font-bold">/mês</span>
                </div>
                <div className="mt-2 text-gray-400 text-[10px] font-black uppercase tracking-widest">Organização imediata</div>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {[
                  "Reduza faltas com confirmações automáticas",
                  "Agenda inteligente rápida",
                  "Cadastro completo de pacientes",
                  "Prontuário digital simples",
                  "Suporte humanizado via chat"
                ].map(f => (
                  <li key={f} className="flex items-start gap-3 text-sm font-bold text-gray-600 leading-snug">
                    <div className="w-5 h-5 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 mt-0.5 shrink-0">
                      <Check size={12} strokeWidth={4} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <Button onClick={() => onEnterApp('signup')} variant="outline" className="w-full h-14 rounded-2xl font-black border-teal-100 text-teal-700 hover:bg-teal-50 mt-auto">
                Começar Agora
              </Button>
            </motion.div>

            {/* Professional Plan (Featured) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="bg-white p-8 md:p-12 rounded-[40px] md:rounded-[48px] border-4 border-teal-500 shadow-[0_40px_80px_-15px_rgba(13,148,136,0.15)] relative z-10 flex flex-col md:-my-6"
            >
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-teal-500 text-white text-[10px] font-black uppercase tracking-widest px-8 py-2.5 rounded-full shadow-lg flex items-center gap-2">
                <Sparkles size={12} fill="currentColor" /> O Mais Escolhido
              </div>
              <div className="mb-8">
                <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600 mb-6">
                  <Crown size={28} />
                </div>
                <h3 className="font-display font-black text-3xl text-gray-900 mb-2">Profissional</h3>
                <p className="text-gray-400 text-sm font-medium">Equivale a <span className="text-teal-600 font-bold">R$ 166/mês</span></p>
              </div>
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-5xl font-black text-gray-900">R$ 497</span>
                  <span className="text-gray-400 text-sm font-bold">/trim.</span>
                </div>
                <div className="mt-4 p-3 bg-teal-50 border border-teal-100 rounded-xl">
                  <p className="text-[10px] font-black text-teal-800 uppercase tracking-widest mb-1">Resultado esperado:</p>
                  <p className="text-xs font-bold text-teal-700 italic leading-tight">"Mais pacientes fechando e menos dinheiro perdido"</p>
                </div>
              </div>
              <ul className="space-y-4 mb-12 flex-1">
                {[
                  "Tudo do plano Starter",
                  "Saiba exatamente quanto sua clínica lucra",
                  "Recupere pacientes de orçamentos abertos",
                  "Cobrança automática de inadimplentes",
                  "Gestão completa de estoque",
                  "Prioridade máxima no suporte"
                ].map(f => (
                  <li key={f} className="flex items-start gap-4 text-sm font-bold text-gray-700 leading-snug">
                    <div className="w-5 h-5 bg-teal-500 rounded-full flex items-center justify-center text-white mt-0.5 shrink-0 shadow-sm shadow-teal-200">
                      <Check size={12} strokeWidth={4} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <Button onClick={() => onEnterApp('signup')} className="w-full h-16 rounded-[24px] font-black shadow-xl shadow-teal-100 text-lg">
                Assinar Agora
              </Button>
            </motion.div>

            {/* Elite Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              className="bg-white p-6 md:p-10 rounded-[32px] md:rounded-[40px] border border-gray-100 shadow-sm hover:shadow-xl transition-all h-full flex flex-col group"
            >
              <div className="mb-8">
                <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 mb-6 group-hover:bg-teal-50 group-hover:text-teal-600 transition-colors">
                  <Star size={24} />
                </div>
                <h3 className="font-display font-black text-2xl text-gray-900 mb-2">Elite</h3>
                <p className="text-gray-400 text-sm font-medium leading-tight">Controle absoluto para grandes clínicas.</p>
              </div>
              <div className="mb-8">
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-gray-900">R$ 2.490</span>
                  <span className="text-gray-400 text-sm font-bold">/ano</span>
                </div>
                <p className="mt-2 text-teal-600 text-[10px] font-black uppercase tracking-widest bg-teal-50 inline-block px-2 py-0.5 rounded">
                  Economia de R$ 1.074 anual
                </p>
                <div className="mt-4 p-3 bg-gray-50 border border-gray-100 rounded-xl">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Foco Estratégico:</p>
                  <p className="text-xs font-bold text-gray-600 italic leading-tight">"Controle total e crescimento previsível"</p>
                </div>
              </div>
              <ul className="space-y-4 mb-10 flex-1">
                {[
                  "Tudo do plano Profissional",
                  "Gestão centralizada Multiclínicas",
                  "Treinamento personalizado (Grátis)",
                  "API de integração aberta",
                  "Insights inteligentes de crescimento",
                  "Suporte Decisive 24/7"
                ].map(f => (
                  <li key={f} className="flex items-start gap-3 text-sm font-bold text-gray-600 leading-snug">
                    <div className="w-5 h-5 bg-teal-50 rounded-full flex items-center justify-center text-teal-600 mt-0.5 shrink-0">
                      <Check size={12} strokeWidth={4} />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
              <Button onClick={() => onEnterApp('signup')} variant="teal" className="w-full h-14 rounded-2xl font-black shadow-lg shadow-teal-50 opacity-80 hover:opacity-100 transition-opacity mt-auto">
                Garantir Desconto Anual
              </Button>
            </motion.div>
          </div>

          <div className="mt-20 flex flex-wrap justify-center items-center gap-10 md:gap-16">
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

          <div className="mt-12 text-center">
            <p className="text-gray-400 text-xs font-black uppercase tracking-widest opacity-60">
               Pagamento seguro via PIX ou Cartão • Nota Fiscal Automática
            </p>
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="max-w-4xl mx-auto">
            <h2 className="font-display font-black text-5xl md:text-7xl text-gray-900 mb-8 leading-tight tracking-tight">
              Sua clínica merece <span className="text-teal-600">o melhor.</span>
            </h2>
            <p className="text-gray-500 text-xl mb-12 max-w-2xl mx-auto leading-relaxed">
              Junte-se a centenas de dentistas que já transformaram seu faturamento e sua organização com o Clario.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
              <Button onClick={() => onEnterApp('signup')} className="w-full sm:w-auto h-20 px-14 text-xl rounded-full shadow-[0_20px_50px_rgba(13,148,136,0.3)]">
                Criar Conta Gratuita <ArrowRight size={24} className="ml-2" />
              </Button>
            </div>
            <p className="mt-8 text-gray-400 text-sm font-bold uppercase tracking-widest flex items-center justify-center gap-2">
              <CheckCircle2 size={16} className="text-teal-500" /> Teste grátis por 14 dias • Sem cartão de crédito
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20 text-center md:text-left">
            <div className="space-y-6">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-teal-200">
                  <Layout size={16} />
                </div>
                <span className="font-display font-extrabold text-xl tracking-tighter text-gray-900">
                  Clario<span className="text-teal-600">.app</span>
                </span>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed max-w-xs mx-auto md:mx-0">
                A revolução na gestão odontológica. Foco total na experiência do seu paciente e no lucro do seu negócio.
              </p>
            </div>
            
            <div>
              <h5 className="font-display font-black text-xs uppercase tracking-widest text-gray-900 mb-6">Produto</h5>
              <ul className="space-y-3 text-sm text-gray-500 font-medium">
                <li><a href="#" className="hover:text-teal-600 transition-colors">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Preços</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Tecnologia</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-display font-black text-xs uppercase tracking-widest text-gray-900 mb-6">Suporte</h5>
              <ul className="space-y-3 text-sm text-gray-500 font-medium">
                <li><a href="#" className="hover:text-teal-600 transition-colors">Ajuda</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">Contato</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">WhatsApp</a></li>
              </ul>
            </div>

            <div>
              <h5 className="font-display font-black text-xs uppercase tracking-widest text-gray-900 mb-6">Social</h5>
              <ul className="space-y-3 text-sm text-gray-400 font-bold uppercase tracking-widest">
                <li><a href="#" className="hover:text-teal-600 transition-colors">Instagram</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">LinkedIn</a></li>
                <li><a href="#" className="hover:text-teal-600 transition-colors">YouTube</a></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-10 border-t border-gray-50 text-center md:text-left">
            <p className="text-gray-400 text-xs font-medium">© 2026 Clario. Todos os direitos reservados. Feito para dentistas modernos.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
