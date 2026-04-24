import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Megaphone, 
  Target, 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  Send,
  Plus
} from 'lucide-react';
import { Button, Card, Badge, Input, cn, Modal } from './UI';
import { useApp } from '../context/AppContext';
import { CRMCampaign } from '../types';

export function Marketing() {
  const { campaigns, updateCampaign, patients, appointments } = useApp();
  const [selectedCampaign, setSelectedCampaign] = useState<CRMCampaign | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const handleEdit = (campaign: CRMCampaign) => {
    setSelectedCampaign(campaign);
    setIsEditModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCampaign) {
      updateCampaign(selectedCampaign.id, selectedCampaign);
      setIsEditModalOpen(false);
    }
  };

  // Retention stats
  const activePatients = patients.filter(p => p.status === 'Ativo').length;
  // Simulating last month's active patients for variation calculation
  const lastMonthActive = Math.floor(activePatients * 0.92);
  const variation = activePatients > 0 ? ((activePatients - lastMonthActive) / lastMonthActive * 100).toFixed(0) : 0;

  const inactivePatients = patients.filter(p => p.status === 'Inativo').length;
  const recentAppointments = appointments.filter(a => {
    const date = new Date(a.date);
    const now = new Date();
    const diff = (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 30;
  }).length;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-display font-black text-3xl text-gray-900 tracking-tight flex items-center gap-3">
            <div className="p-2 bg-teal-100 rounded-xl">
              <Megaphone className="text-teal-600" size={24} />
            </div>
            Marketing & CRM
          </h2>
          <p className="text-gray-500 font-medium text-lg mt-2 tracking-tight">Fidelize seus pacientes com automações inteligentes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex justify-between items-start mb-1">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pacientes Ativos</div>
            <div className="text-[10px] font-bold text-green-500 bg-green-50 px-1.5 py-0.5 rounded-full">+{variation}%</div>
          </div>
          <div className="font-display text-2xl font-extrabold text-gray-800 tracking-tight">{activePatients}</div>
          <div className="text-[11px] font-medium mt-1 text-green-500 flex items-center gap-1">
            <Users size={12} /> Base principal
          </div>
        </Card>
        <Card className="p-6">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Taxa de Retorno</div>
          <div className="font-display text-2xl font-extrabold text-gray-800 tracking-tight">84%</div>
          <div className="text-[11px] font-medium mt-1 text-teal-500 flex items-center gap-1">
            <TrendingUp size={12} /> Alta fidelidade
          </div>
        </Card>
        <Card className="p-6">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Inativos (Resgate)</div>
          <div className="font-display text-2xl font-extrabold text-gray-800 tracking-tight">{inactivePatients}</div>
          <div className="text-[11px] font-medium mt-1 text-amber-500 flex items-center gap-1">
            <Target size={12} /> Oportunidade
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex justify-between items-start mb-1">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Leads este mês</div>
            {recentAppointments > 10 && (
              <div className="animate-pulse">
                <Badge variant="teal" className="text-[8px] py-0 px-1.5">NOVO</Badge>
              </div>
            )}
          </div>
          <div className="font-display text-2xl font-extrabold text-gray-800 tracking-tight">{recentAppointments}</div>
          <div className="text-[11px] font-medium mt-1 text-blue-500 flex items-center gap-1">
            <Plus size={12} /> Novos contatos
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card title="Automações de Relacionamento" className="p-0 overflow-hidden">
            <div className="divide-y divide-gray-100">
              {campaigns.map(campaign => (
                <div key={campaign.id} className="p-6 hover:bg-gray-50 transition-colors group cursor-pointer" onClick={() => handleEdit(campaign)}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-3 rounded-2xl",
                        campaign.type === 'birthday' ? "bg-pink-100 text-pink-600" : 
                        campaign.type === 'retention' ? "bg-teal-100 text-teal-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {campaign.type === 'birthday' ? <Calendar size={20} /> : 
                         campaign.type === 'retention' ? <TrendingUp size={20} /> : <MessageSquare size={20} />}
                      </div>
                      <div>
                        <h4 className="font-display font-bold text-gray-900">{campaign.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={campaign.status === 'active' ? 'green' : 'gray'}>
                            {campaign.status === 'active' ? 'Ativado' : 'Desativado'}
                          </Badge>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">WhatsApp</span>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">Configurar</Button>
                  </div>
                  <div className="bg-white/50 border border-gray-100 p-4 rounded-xl">
                    <p className="text-xs text-gray-500 italic leading-relaxed">
                      "{campaign.message}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Recursos Premium Sugeridos" className="p-8 bg-linear-to-br from-teal-600 to-teal-800 text-white border-none shadow-xl shadow-teal-100/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="p-3 bg-white/10 rounded-2xl w-fit">
                  <ShieldCheck size={24} />
                </div>
                <h3 className="font-display font-bold text-xl">Integração WhatsApp API</h3>
                <p className="text-teal-100/80 text-sm leading-relaxed">
                  Envie mensagens automáticas sem risco de banimento e gerencie conversas em equipe.
                </p>
                <Button className="bg-white text-teal-700 hover:bg-teal-50 border-none font-bold">Solicitar Proposta</Button>
              </div>
              <div className="space-y-4">
                <div className="p-3 bg-white/10 rounded-2xl w-fit">
                  <Target size={24} />
                </div>
                <h3 className="font-display font-bold text-xl">Campanhas de Tráfego</h3>
                <p className="text-teal-100/80 text-sm leading-relaxed">
                  Criamos seus anúncios no Google e Instagram para atrair pacientes qualificados.
                </p>
                <Button className="bg-teal-500/30 text-white hover:bg-teal-500/50 border-white/20 font-bold">Saber Mais</Button>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Analytics" className="p-6">
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-400">
                  <span>Abertura de Mensagens</span>
                  <span className="text-teal-600">92%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 w-[92%] rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-400">
                  <span>Conversão (Agendamentos)</span>
                  <span className="text-teal-600">18%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 w-[18%] rounded-full" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-400">
                  <span>LTV (Tempo de Vida)</span>
                  <span className="text-teal-600">R$ 2.450</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 w-[65%] rounded-full" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-amber-100 bg-amber-50/30 shadow-none">
            <h4 className="flex items-center gap-2 font-display font-bold text-amber-800 mb-4">
              <MessageSquare size={18} /> Dica Clário
            </h4>
            <p className="text-xs text-amber-800/80 leading-relaxed">
              Pacientes que recebem lembretes personalizados têm 30% menos taxa de falta. Mantenha suas automações ativas para otimizar sua agenda.
            </p>
          </Card>
        </div>
      </div>

      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        title="Editar Automação"
      >
        <form onSubmit={handleSave} className="space-y-6">
          {selectedCampaign && (
            <>
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Mensagem do WhatsApp</label>
                <textarea 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all text-sm min-h-[150px] leading-relaxed"
                  value={selectedCampaign.message}
                  onChange={(e) => setSelectedCampaign({...selectedCampaign, message: e.target.value})}
                  placeholder="Escreva a mensagem..."
                />
                <p className="text-[10px] text-gray-400 italic">Use [NOME] para personalizar automaticamente com o nome do paciente.</p>
              </div>

              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <input 
                  type="checkbox" 
                  id="active"
                  className="w-5 h-5 accent-teal-600 rounded-lg"
                  checked={selectedCampaign.status === 'active'}
                  onChange={(e) => setSelectedCampaign({...selectedCampaign, status: e.target.checked ? 'active' : 'inactive'})}
                />
                <label htmlFor="active" className="text-sm font-bold text-gray-700 cursor-pointer">Campanha Ativada</label>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsEditModalOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="teal" className="flex-1 shadow-lg shadow-teal-100">Salvar Mudanças</Button>
              </div>
            </>
          )}
        </form>
      </Modal>
    </motion.div>
  );
}
