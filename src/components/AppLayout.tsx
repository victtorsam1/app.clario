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
  CreditCard 
} from 'lucide-react';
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
    { id: 'estoque', icon: Package, label: 'Estoque', category: 'Principal' },
    { id: 'documentos', icon: FileText, label: 'Documentos', category: 'Principal' },
    { id: 'financeiro', icon: DollarSign, label: 'Caixa', category: 'Financeiro' },
    { id: 'cobrancas', icon: FileText, label: 'Cobranças', category: 'Financeiro' },
    { id: 'insights', icon: TrendingUp, label: 'Insights', category: 'Análise' },
    { id: 'settings', icon: CreditCard, label: 'Configurações', category: 'Configuração' },
  ];

  const NavItem = ({ itemId, icon: Icon, label, mobile = false }: { itemId: string; icon: any; label: string; mobile?: boolean; key?: any }) => (
    <button 
      onClick={() => setActiveTab(itemId)}
      className={cn(
        "flex transition-all text-left font-bold",
        mobile ? (
          "flex-col items-center gap-1 flex-1 py-2"
        ) : (
          "items-center gap-3 px-4 py-2.5 rounded-xl w-full"
        ),
        activeTab === itemId 
          ? (mobile ? "text-teal-600" : "bg-teal-50 text-teal-600 shadow-sm") 
          : (mobile ? "text-gray-400" : "text-gray-500 hover:bg-gray-100 hover:text-gray-800")
      )}
    >
      <Icon size={mobile ? 20 : 18} />
      <span className={cn(mobile ? "text-[9px] uppercase tracking-widest" : "text-sm")}>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#F8FDFB] flex flex-col">
      {/* Top Header */}
      <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-teal-200 lg:hidden">
             <LayoutDashboard size={18} />
          </div>
          <div className="font-display text-xl font-black text-gray-800 tracking-tighter italic">
            Clario<span className="text-teal-500">.app</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-[10px] font-black text-gray-800 uppercase tracking-widest mb-0.5 leading-none">
              {userProfile?.clinicName || 'Minha Clínica'}
            </div>
            <div className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">
              Dr(a) {userProfile?.name?.split(' ')[0] || 'Clario'}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center text-white font-display font-black shadow-lg shadow-teal-100 border-2 border-white text-xs">
            {initials}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar - Desktop Only */}
        <aside className="w-64 bg-white border-r border-gray-100 p-4 flex flex-col gap-8 hidden lg:flex">
          <div>
            <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4 px-4">Menu Principal</div>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.filter(i => i.category === 'Principal').map(item => (
                <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4 px-4">Financeiro</div>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.filter(i => i.category === 'Financeiro').map(item => (
                <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4 px-4">Inteligência</div>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.filter(i => i.category === 'Análise').map(item => (
                <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black text-gray-300 uppercase tracking-[0.2em] mb-4 px-4">Configuração</div>
            <div className="flex flex-col gap-1">
              {NAV_ITEMS.filter(i => i.category === 'Configuração').map(item => (
                <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} />
              ))}
            </div>
          </div>

          <div className="mt-auto pt-6 border-t border-gray-50">
            <button 
              onClick={onLogout}
              className="flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all w-full text-left font-bold text-gray-400 hover:bg-red-50 hover:text-red-500 group"
            >
              <div className="p-2 rounded-lg bg-gray-50 group-hover:bg-red-100 transition-colors">
                <LogOut size={16} />
              </div>
              Sair do Sistema
            </button>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 md:p-8 lg:p-10 pb-20 md:pb-24 lg:pb-10 scroll-smooth">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>

        {/* Bottom Nav - Mobile Only */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-2 py-0.5 flex items-center justify-around z-[90] shadow-[0_-10px_30px_rgba(0,0,0,0.03)] backdrop-blur-md bg-white/80">
          {NAV_ITEMS.slice(0, 4).map(item => (
            <NavItem key={item.id} itemId={item.id} icon={item.icon} label={item.label} mobile />
          ))}
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "flex flex-col items-center gap-1 flex-1 py-2 transition-all font-bold",
              activeTab === 'settings' || activeTab === 'financeiro' || activeTab === 'insights' || activeTab === 'cobrancas' || activeTab === 'documentos'
                ? "text-teal-600" 
                : "text-gray-400"
            )}
          >
            <div className="p-1 rounded-lg">
              <LogOut size={20} className="rotate-90" />
            </div>
            <span className="text-[9px] uppercase tracking-widest">Mais</span>
            
            {/* Simple Mobile Overfow Menu Overlay if activeTab is "extra" - for now just linking to settings */}
          </button>
        </div>
      </div>
    </div>
  );
}
