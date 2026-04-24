import React, { useState } from 'react';
import { Plus, AlertCircle, TrendingUp, Clock, CheckCircle2, DollarSign } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { Button, Badge, Card, cn, Modal, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { DASHBOARD_CHART_DATA } from '../data/mockData';
import { Package, Users } from 'lucide-react';

export function Dashboard({ onNavigate }: { onNavigate?: (tab: string) => void }) {
  const { appointments, patients, addAppointment, transactions, confirmPayment, userProfile, completeAppointment, stock } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const lowStockItems = stock.filter(item => item.quantity <= item.minQuantity);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [finishData, setFinishData] = useState({
    evolution: '',
    paid: true
  });

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [formData, setFormData] = useState({
    patientId: '',
    time: '08:00',
    procedure: '',
    date: new Date().toISOString().split('T')[0],
    value: ''
  });

  const appointmentsOnDate = appointments.filter(a => a.date === selectedDate);
  const incomeOnDate = transactions
    .filter(t => t.date === selectedDate && t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(formData.patientId));
    if (!patient) return;

    if (isEditAppointmentMode && selectedAppointment) {
      useApp().updateAppointment(selectedAppointment.id, {
        patientId: patient.id,
        patientName: patient.nome,
        time: formData.time,
        date: formData.date,
        procedure: formData.procedure || 'Consulta',
        value: Number(formData.value) || 0
      });
    } else {
      addAppointment({
        patientId: patient.id,
        patientName: patient.nome,
        time: formData.time,
        date: formData.date,
        procedure: formData.procedure || 'Consulta',
        status: 'Confirmado',
        value: Number(formData.value) || 0,
        paymentStatus: 'Pendente'
      });
    }

    handleCloseAppointmentModal();
  };

  const handleOpenFinishModal = (app: any) => {
    if (app.status === 'Finalizado') return;
    setSelectedAppointment(app);
    setFinishData({ evolution: '', paid: true });
    setIsFinishModalOpen(true);
  };

  const handleFinishAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    completeAppointment(selectedAppointment.id, finishData.evolution, finishData.paid);
    setIsFinishModalOpen(false);
    setSelectedAppointment(null);
  };

  const [isEditAppointmentMode, setIsEditAppointmentMode] = useState(false);

  const handleEditAppointment = () => {
    if (!selectedAppointment) return;
    setFormData({
      patientId: selectedAppointment.patientId.toString(),
      time: selectedAppointment.time,
      procedure: selectedAppointment.procedure,
      date: selectedAppointment.date,
      value: selectedAppointment.value?.toString() || ''
    });
    setIsEditAppointmentMode(true);
    setIsFinishModalOpen(false);
    setIsModalOpen(true);
  };

  const handleCloseAppointmentModal = () => {
    setIsModalOpen(false);
    setIsEditAppointmentMode(false);
    setFormData({ patientId: '', time: '08:00', procedure: '', date: selectedDate, value: '' });
  };

  const stats = [
    { 
      label: 'Faturamento de Hoje', 
      value: `R$${incomeOnDate.toLocaleString('pt-BR')}`, 
      change: 'Em relação à meta', 
      trend: incomeOnDate > 500 ? '+12%' : '-5%', 
      color: incomeOnDate > 500 ? 'teal' : 'amber',
      icon: DollarSign
    },
    { 
      label: 'Agendamentos', 
      value: appointmentsOnDate.length.toString(), 
      change: 'Consultas para data', 
      trend: appointmentsOnDate.length > 3 ? 'Alta' : 'Normal',
      color: 'blue',
      icon: Clock
    },
    { 
      label: 'Ocupação da Agenda', 
      value: appointmentsOnDate.length > 5 ? '92%' : '45%', 
      change: 'Capacidade técnica', 
      trend: appointmentsOnDate.length > 5 ? 'Otimizado' : 'Disponível',
      color: 'purple',
      icon: TrendingUp
    },
    { 
      label: 'Base de Pacientes', 
      value: patients.filter(p => p.status === 'Ativo').length.toString(), 
      change: 'Pacientes ativos', 
      trend: '+4 novos',
      color: 'teal',
      icon: Users
    },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-10"
    >
      <div className="flex justify-between items-end flex-wrap gap-6">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="font-display text-3xl md:text-5xl font-black text-slate-800 tracking-tight"
          >
            Olá, {userProfile?.name?.split(' ')[0] || 'Doutor(a)'}
            <span className="text-teal-500 animate-pulse ml-2">.</span>
          </motion.h1>
          <div className="flex items-center gap-3 mt-3">
            <Badge variant="teal" className="px-3 py-1 bg-teal-50 text-teal-600 font-black text-[10px] uppercase tracking-widest border border-teal-100">
              {userProfile?.specialty || 'Especialista'}
            </Badge>
            <div className="h-4 w-px bg-slate-200" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">CRO: {userProfile?.cro || 'N/D'}</span>
          </div>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2 bg-white border border-slate-100 rounded-2xl px-4 py-2.5 shadow-sm hover:shadow-md transition-shadow">
            <TrendingUp size={16} className="text-teal-500" />
            <input 
              type="date" 
              className="outline-none text-xs font-black text-slate-600 cursor-pointer bg-transparent"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button variant="teal" onClick={() => setIsModalOpen(true)} className="h-[46px] px-6 rounded-2xl shadow-xl shadow-teal-500/10 font-bold group">
              <Plus size={18} className="mr-2 group-hover:rotate-90 transition-transform" /> Nova consulta
            </Button>
          </motion.div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s, idx) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Card className="p-6 relative overflow-hidden group hover:shadow-2xl hover:shadow-slate-200/50 transition-all border-none ring-1 ring-slate-100/50 bg-white/80 backdrop-blur-sm">
              <div className={cn(
                "absolute -right-4 -top-4 w-16 h-16 rounded-full opacity-5 transition-transform group-hover:scale-150 duration-700",
                s.color === 'teal' ? "bg-teal-500" : s.color === 'blue' ? "bg-blue-500" : "bg-purple-500"
              )} />
              
              <div className="flex justify-between items-start mb-4">
                <div className={cn(
                  "p-2.5 rounded-xl transition-colors",
                  s.color === 'teal' ? "bg-teal-50 text-teal-600" : s.color === 'blue' ? "bg-blue-50 text-blue-600" : "bg-purple-50 text-purple-600"
                )}>
                  <s.icon size={20} />
                </div>
                <div className={cn(
                   "text-[10px] font-black px-2 py-0.5 rounded-full",
                   s.trend.startsWith('+') || s.trend === 'Alta' || s.trend === 'Otimizado' 
                    ? "bg-green-50 text-green-600" 
                    : "bg-amber-50 text-amber-600"
                )}>
                  {s.trend}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{s.label}</div>
                <div className="font-display text-3xl font-black text-slate-800 tracking-tight">{s.value}</div>
                <p className="text-[11px] text-slate-400 font-medium pt-1">{s.change}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <Card title={`Agenda de Atendimentos — ${selectedDate}`} headerAction={<Badge variant="teal">{appointmentsOnDate.length} pacientes</Badge>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left border-b border-slate-50">
                <tr className="text-slate-400 font-black uppercase text-[10px] tracking-widest">
                  <th className="pb-4 pr-4">Paciente</th>
                  <th className="pb-4 pr-4">Horário / Valor</th>
                  <th className="pb-4 text-right">Ação / Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50/50">
                {appointmentsOnDate.length > 0 ? appointmentsOnDate.map(item => {
                  const initials = item.patientName.split(' ').slice(0,2).map(n=>n[0]).join('');
                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => handleOpenFinishModal(item)}
                      className={cn(
                        "hover:bg-slate-50 transition-all cursor-pointer group",
                        item.status === 'Finalizado' && "opacity-40"
                      )}
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center font-display font-black text-[11px] shadow-sm transition-all",
                            "bg-slate-100 text-slate-600 group-hover:bg-teal-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-teal-500/20"
                          )}>
                            {initials}
                          </div>
                          <div>
                            <span className="font-bold text-slate-800 block">{item.patientName}</span>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.procedure || 'Consulta'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="text-xs font-black text-slate-700 flex items-center gap-1.5 mb-0.5">
                          <Clock size={12} className="text-teal-500" /> {item.time}
                        </div>
                        <div className="text-[11px] font-black text-teal-600 tracking-tight">R$ {item.value?.toLocaleString('pt-BR') || '0,00'}</div>
                      </td>
                      <td className="py-4 text-right">
                        <div className="flex flex-col items-end gap-1.5">
                          <Badge variant={item.status === 'Finalizado' ? 'gray' : item.status === 'Confirmado' ? 'green' : (item.status === 'Pendente' ? 'amber' : 'red')} className="text-[9px] py-0 px-2 h-5">
                            {item.status.toUpperCase()}
                          </Badge>
                          <div className="flex items-center gap-1.5">
                            {item.paymentStatus === 'Pago' ? (
                                <span className="flex items-center gap-1 text-[10px] font-black text-green-500 bg-green-50 px-2 py-0.5 rounded-lg border border-green-100 uppercase tracking-tighter">
                                  <CheckCircle2 size={12} /> Pago
                                </span>
                              ) : item.paymentStatus === 'Parcelado' ? (
                                <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100 uppercase tracking-tighter">
                                  Parcelado
                                </span>
                              ) : (
                                <span className="text-[10px] font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 uppercase tracking-tighter">
                                  Pendente
                                </span>
                              )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={3} className="py-16 text-center">
                       <div className="flex flex-col items-center gap-2 opacity-20">
                          <Clock size={40} className="text-slate-400" />
                          <p className="text-[10px] font-black uppercase tracking-widest">Nenhuma consulta hoje</p>
                       </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Performance Financeira" headerAction={<Badge variant="gray">Últimos 6 meses</Badge>}>
          <div className="h-64 mt-4">
            {DASHBOARD_CHART_DATA.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DASHBOARD_CHART_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 900, fill: '#94A3B8' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#F8FAFC' }}
                    contentStyle={{ 
                      borderRadius: '16px', 
                      border: 'none', 
                      boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                      padding: '12px'
                    }}
                    labelStyle={{ fontWeight: 900, color: '#1E293B', marginBottom: '4px' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={24}>
                    {DASHBOARD_CHART_DATA.map((_entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        className="transition-all duration-500"
                        fill={index === DASHBOARD_CHART_DATA.length - 1 ? '#0D9488' : '#99F6E4'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-3 border-2 border-dashed border-slate-100 rounded-3xl">
                <TrendingUp size={40} className="opacity-10" />
                <p className="text-[11px] font-black uppercase tracking-[0.2em] opacity-30">Aguardando novos lançamentos</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card title="Alertas do Dia" headerAction={<Badge variant="danger">{patients.filter(p => p.status === 'Inadimplente').length + lowStockItems.length}</Badge>}>
          <div className="space-y-4">
            {patients.filter(p => p.status === 'Inadimplente').length > 0 && (
              <motion.div whileHover={{ scale: 1.01 }} className="flex items-center justify-between gap-4 p-5 rounded-3xl bg-red-50/50 border border-red-100 group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <AlertCircle size={24} className="text-red-500" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-red-900 leading-tight">
                      {patients.filter(p => p.status === 'Inadimplente').length} pacientes inadimplentes
                    </div>
                    <div className="text-[10px] font-bold text-red-600/60 uppercase tracking-widest mt-1">Ações recomendadas disponíveis</div>
                  </div>
                </div>
                <Button variant="danger" className="py-2.5 px-4 text-[10px] font-black uppercase shadow-lg shadow-red-500/10" onClick={() => onNavigate?.('cobrancas')}>Notificar</Button>
              </motion.div>
            )}

            {lowStockItems.length > 0 && (
              <motion.div whileHover={{ scale: 1.01 }} className="flex items-center justify-between gap-4 p-5 rounded-3xl bg-amber-50/50 border border-amber-100 group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center shrink-0">
                    <Package size={24} className="text-amber-500" />
                  </div>
                  <div>
                    <div className="text-sm font-black text-amber-900 leading-tight">
                      {lowStockItems.length} materiais em estoque crítico
                    </div>
                    <div className="text-[10px] font-bold text-amber-600/60 uppercase tracking-widest mt-1">Solicitação de compra pendente</div>
                  </div>
                </div>
                <Button variant="teal" className="py-2.5 px-4 text-[10px] font-black uppercase bg-amber-500 hover:bg-amber-600 text-white border-none shadow-lg shadow-amber-500/10" onClick={() => onNavigate?.('estoque')}>Repor</Button>
              </motion.div>
            )}

            {patients.filter(p => p.status === 'Inadimplente').length === 0 && lowStockItems.length === 0 && (
              <div className="py-12 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-16 h-16 rounded-full bg-teal-50 flex items-center justify-center text-teal-500 mb-2">
                  <CheckCircle2 size={32} />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">Tudo em conformidade hoje</p>
              </div>
            )}
          </div>
        </Card>

        <Card title="Próximos Passos Sugeridos" headerAction={<Badge variant="gray">AI Insight</Badge>}>
          <div className="space-y-4">
             <div className="p-5 rounded-3xl bg-blue-50/50 border border-blue-100 flex items-start gap-4">
                <div className="p-2 bg-white rounded-xl shadow-sm text-blue-500">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-blue-900">Aumento de leads de Marketing</p>
                  <p className="text-[11px] text-blue-700/70 mt-1">Sua última campanha gerou 15% mais cliques. Considere impulsionar o post no Instagram.</p>
                  <button className="text-[10px] font-black text-blue-600 underline uppercase tracking-widest mt-3" onClick={() => onNavigate?.('marketing')}>Ver Campanha</button>
                </div>
             </div>
             
             <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 flex items-start gap-4">
                <div className="p-2 bg-white rounded-xl shadow-sm text-slate-400">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">Reativação de Pacientes</p>
                  <p className="text-[11px] text-slate-500 mt-1">8 pacientes não retornam há mais de 6 meses. Que tal enviar uma mensagem de "saudades"?</p>
                  <button className="text-[10px] font-black text-slate-600 underline uppercase tracking-widest mt-3" onClick={() => onNavigate?.('pacientes')}>Lista de Reativação</button>
                </div>
             </div>
          </div>
        </Card>
      </div>
      <Modal 
        isOpen={isFinishModalOpen} 
        onClose={() => setIsFinishModalOpen(false)} 
        title="Assistente de Fechamento"
      >
        <form onSubmit={handleFinishAppointment} className="space-y-6">
          <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100">
            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Paciente em atendimento</p>
            <p className="font-bold text-gray-800">{selectedAppointment?.patientName}</p>
            <p className="text-xs text-gray-500">{selectedAppointment?.procedure} • {selectedAppointment?.time}</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Evolução Clínica *</label>
            <textarea 
              required
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm min-h-[101px]"
              placeholder="Descreva o que foi realizado hoje..."
              value={finishData.evolution}
              onChange={(e) => setFinishData({...finishData, evolution: e.target.value})}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
            <div>
              <p className="text-xs font-bold text-gray-700">Pagamento recebido?</p>
              <p className="text-[10px] text-gray-400">Total: R$ {selectedAppointment?.value || 0}</p>
            </div>
            <div className="flex p-1 bg-white rounded-xl border border-gray-200">
              <button 
                type="button"
                onClick={() => setFinishData({...finishData, paid: true})}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-black transition-all",
                  finishData.paid ? "bg-teal-400 text-white shadow-sm" : "text-gray-400 hover:bg-gray-50"
                )}
              >
                SIM
              </button>
              <button 
                type="button"
                onClick={() => setFinishData({...finishData, paid: false})}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-[10px] font-black transition-all",
                  !finishData.paid ? "bg-amber-400 text-white shadow-sm" : "text-gray-400 hover:bg-gray-50"
                )}
              >
                NÃO
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="ghost" className="flex-1 py-4 rounded-2xl" onClick={() => setIsFinishModalOpen(false)}>Cancelar</Button>
            <Button type="button" variant="teal" className="flex-1 py-4 rounded-2xl border border-teal-100 font-bold bg-white text-teal-600" onClick={handleEditAppointment}>
              Editar Dados
            </Button>
            <Button type="submit" variant="teal" className="flex-1 py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              Finalizar e Salvar
            </Button>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseAppointmentModal} 
        title={isEditAppointmentMode ? "Editar Agendamento" : "Agendar Nova Consulta"}
      >
        <form onSubmit={handleAddAppointment} className="space-y-5">
          <Select 
            label="Paciente *"
            required
            value={formData.patientId}
            onChange={(e) => setFormData({...formData, patientId: e.target.value})}
            options={[
              { value: '', label: 'Selecione um paciente...' },
              ...patients.map(p => ({ value: p.id.toString(), label: p.nome }))
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Data *"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
            />
            <Input 
              label="Horário *"
              type="time"
              required
              value={formData.time}
              onChange={(e) => setFormData({...formData, time: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label="Valor Sugerido (R$) *"
              type="number"
              required
              placeholder="0.00"
              value={formData.value}
              onChange={(e) => setFormData({...formData, value: e.target.value})}
            />
            <Input 
              label="Procedimento"
              placeholder="Ex: Limpeza, Canal..."
              value={formData.procedure}
              onChange={(e) => setFormData({...formData, procedure: e.target.value})}
            />
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100">Confirmar Agendamento</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
