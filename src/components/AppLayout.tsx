import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  DollarSign, 
  FileText, 
  TrendingUp, 
  LogOut,
  Package,
  CreditCard,
  Megaphone,
  Plus,
  Search,
  Bell,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './UI';
import { useApp } from '../context/AppContext';

interface LayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppLayout({ activeTab, setActiveTab, onLogout, children }: LayoutProps) {
  const { userProfile } = useApp();
  let initials = userProfile?.name 
    ? userProfile.name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0].toUpperCase()).join('')
    : 'CA';
  
  if (!initials) initials = 'CA';

  const NAV_ITEMS = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Painel', category: 'Principal' },
    { id: 'agenda', icon: Calendar, label: 'Agenda', category: 'Principal' },
    { id: 'pacientes', icon: Users, label: 'Pacientes', category: 'Principal' },
    { id: 'estoque', icon: Package, label: 'Logística', category: 'Principal' },
    { id: 'documentos', icon: FileText, label: 'Documentos', category: 'Principal' },
    { id: 'marketing', icon: Megaphone, label: 'Marketing', category: 'Principal' },
    { id: 'financeiro', icon: DollarSign, label: 'Caixa', category: 'Financeiro' },
    { id: 'cobrancas', icon: FileText, label: 'Cobranças', category: 'Financeiro' },
    { id: 'insights', icon: TrendingUp, label: 'Insights', category: 'Análise' },
    { id: 'settings', icon: CreditCard, label: 'Configurações', category: 'Configuração' },
  ];

  const NavItem = ({ itemId, icon: Icon, label, mobile = false }: { itemId: string; icon: any; label: string; mobile?: boolean; key?: any }) => (
    <button 
      onClick={() => setActiveTab(itemId)}
      className={cn(
        "flex transition-all text-left font-bold group relative",
        mobile ? (
          "flex-col items-center gap-1 flex-1 py-1"
        ) : (
          "items-center gap-3 px-4 py-2.5 rounded-xl w-full"
        ),
        activeTab === itemId 
          ? (mobile ? "text-teal-600" : "bg-teal-50 text-teal-600 shadow-sm ring-1 ring-teal-100") 
          : (mobile ? "text-slate-400" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900")
      )}
    >
      <Icon size={mobile ? 20 : 18} className={cn("transition-transform duration-300", activeTab === itemId ? "scale-110" : "group-hover:scale-110")} />
      <span className={cn(mobile ? "text-[8px] font-black uppercase tracking-widest mt-1" : "text-sm")}>{label}</span>
      {!mobile && activeTab === itemId && (
        <motion.div 
          layoutId="activeIndicator"
          className="absolute right-2 w-1.5 h-1.5 bg-teal-500 rounded-full shadow-[0_0_8px_rgba(20,184,166,0.5)]" 
        />
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      {/* Top Header */}
      <header className="h-18 bg-white/80 backdrop-blur-md border-b border-slate-100 flex items-center justify-between px-6 md:px-10 sticky top-0 z-[100]">
        <div className="flex items-center gap-4">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setActiveTab('dashboard')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-teal-400 to-teal-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-teal-500/20">
               <TrendingUp size={22} className="rotate-3" />
            </div>
            <div className="font-display text-2xl font-black text-slate-800 tracking-tight hidden sm:block">
              CLINI<span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-teal-700">CORP</span>
            </div>
          </motion.div>
        </div>

        <div className="flex items-center gap-4 md:gap-8 grow justify-center max-w-xl mx-auto px-4">
          <div className="relative w-full hidden md:block group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-500 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Pesquisar pacoentes, prontuários..." 
              className="w-full bg-slate-50/50 border border-slate-100 rounded-2xl py-2.5 pl-12 pr-4 outline-none focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all text-sm font-medium"
            />
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6">
          <button className="w-10 h-10 rounded-xl hover:bg-slate-50 flex items-center justify-center text-slate-500 relative transition-all group">
            <Bell size={20} className="group-hover:rotate-12 transition-transform" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full group-hover:scale-125 transition-transform"></span>
          </button>
          
          <div className="h-8 w-px bg-slate-100 hidden sm:block" />
          
          <div className="flex items-center gap-3 pl-2">
            <div className="text-right hidden md:block">
              <p className="text-sm font-black text-slate-800 leading-none mb-1">
                {userProfile?.name?.split(' ').slice(0, 2).join(' ') || 'Dr. Médico'}
              </p>
              <div className="flex items-center justify-end gap-1.5 leading-none">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest leading-none">
                  Online
                </span>
              </div>
            </div>
            <motion.div 
              whileHover={{ y: -2 }}
              className="w-10 h-10 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 flex items-center justify-center text-white font-display font-black shadow-lg shadow-teal-500/20 border-2 border-white ring-1 ring-slate-100 text-xs"
            >
              {initials}
            </motion.div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar - Desktop Only */}
        <aside className="w-72 bg-white border-r border-slate-100 p-6 flex flex-col gap-10 hidden lg:flex shrink-0">
          <div className="space-y-8">
            <section>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 px-4 flex items-center justify-between">
                <span>Principal</span>
                <div className="w-4 h-px bg-slate-100" />
              </div>
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.filter(i => i.category === 'Principal').map(item => (
                  <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
                ))}
              </div>
            </section>

            <section>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 px-4 flex items-center justify-between">
                <span>Financeiro</span>
                <div className="w-4 h-px bg-slate-100" />
              </div>
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.filter(i => i.category === 'Financeiro').map(item => (
                  <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
                ))}
              </div>
            </section>

            <section>
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 px-4 flex items-center justify-between">
                <span>Análise e Config</span>
                <div className="w-4 h-px bg-slate-100" />
              </div>
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.filter(i => ['Análise', 'Configuração'].includes(i.category)).map(item => (
                  <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
                ))}
              </div>
            </section>
          </div>

          <div className="mt-auto pt-6 border-t border-slate-50">
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-3 rounded-2xl transition-all w-full text-left font-bold text-slate-400 hover:bg-red-50 hover:text-red-600 group"
            >
              <div className="w-8 h-8 rounded-xl bg-slate-50 group-hover:bg-red-100 flex items-center justify-center transition-colors">
                <LogOut size={16} />
              </div>
              <span className="text-sm">Encerrar Sessão</span>
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 lg:p-10 pb-24 md:pb-32 lg:pb-10 scroll-smooth relative bg-gradient-to-br from-white to-slate-50/50">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Floating Action Button */}
          <div className="fixed bottom-10 right-10 z-[110] hidden md:block">
            <motion.button 
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab('agenda')}
              className="group w-16 h-16 bg-gradient-to-br from-teal-500 to-teal-700 text-white rounded-3xl shadow-[0_20px_50px_rgba(20,184,166,0.3)] flex items-center justify-center hover:shadow-[0_25px_60px_rgba(20,184,166,0.4)] transition-all relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/10 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full" />
              <Plus size={32} className="relative z-10" />
              
              {/* Tooltip hint */}
              <div className="absolute right-[110%] bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
                Novo Agendamento
              </div>
            </motion.button>
          </div>
        </main>

        {/* Bottom Nav - Mobile Only */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 px-2 py-1 flex items-center justify-around z-[120] shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
          {NAV_ITEMS.filter(i => ['dashboard', 'agenda', 'pacientes', 'financeiro'].includes(i.id)).map(item => (
            <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} mobile />
          ))}
          <button 
            onClick={() => setActiveTab('marketing')}
            className={cn(
              "flex flex-col items-center gap-1 flex-1 py-1 transition-all font-bold",
              !['dashboard', 'agenda', 'pacientes', 'financeiro'].includes(activeTab)
                ? "text-teal-600" 
                : "text-slate-400"
            )}
          >
            <div className="w-6 h-6 flex items-center justify-center">
              <ChevronRight size={20} className="rotate-[-90deg]" />
            </div>
            <span className="text-[8px] font-black uppercase tracking-widest">Mais</span>
          </button>
        </div>
      </div>
    </div>
  );
}
