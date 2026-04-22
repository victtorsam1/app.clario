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
import { Package } from 'lucide-react';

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
    { label: `Faturamento — ${selectedDate}`, value: `R$${incomeOnDate.toLocaleString('pt-BR')}`, change: 'Faturamento do dia', color: 'up' },
    { label: 'Consultas no dia', value: appointmentsOnDate.length.toString(), change: 'Confirmadas para a data', color: 'up' },
    { label: 'Status da agenda', value: appointmentsOnDate.length > 5 ? 'Cheia' : 'Tranquila', change: 'Ocupação', color: 'down' },
    { label: 'Pacientes Ativos', value: patients.filter(p => p.status === 'Ativo').length.toString(), change: 'Base total', color: 'up' },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">
            Olá, {userProfile?.name?.split(' ')[0] || 'Doutor(a)'} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1 flex items-center gap-2">
            <Badge variant="gray" className="scale-75 origin-left">{userProfile?.specialty || 'Especialista'}</Badge>
            <span className="font-bold text-[10px] uppercase tracking-widest">CRO: {userProfile?.cro || 'N/D'}</span>
          </p>
        </div>
        <div className="flex gap-3 items-center">
          <div className="flex items-center gap-2 bg-white border border-gray-100 rounded-xl px-3 py-1.5 shadow-sm">
            <TrendingUp size={16} className="text-teal-500" />
            <input 
              type="date" 
              className="outline-none text-xs font-bold text-gray-600 cursor-pointer"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          <Button variant="teal" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Nova consulta
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className="p-4 md:p-6">
            <div className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">{s.label}</div>
            <div className="font-display text-xl md:text-2xl font-extrabold text-gray-800 tracking-tight">{s.value}</div>
            <div className={cn(
              "text-[10px] md:text-[11px] font-medium mt-1 flex items-center gap-1",
              s.color === 'up' ? "text-green-500" : s.color === 'down' ? "text-red-400" : "text-amber-500"
            )}>
              {s.color === 'up' ? '↑' : '↓'} {s.change}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card title={`Consultas de ${selectedDate}`} headerAction={<Badge variant="teal">{appointmentsOnDate.length} agendadas</Badge>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left border-b border-gray-100">
                <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                  <th className="pb-3 pr-4">Paciente</th>
                  <th className="pb-3 pr-4">Horário / Valor</th>
                  <th className="pb-3">Agendamento / Pagto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {appointmentsOnDate.length > 0 ? appointmentsOnDate.map(item => {
                  const initials = item.patientName.split(' ').slice(0,2).map(n=>n[0]).join('');
                  return (
                    <tr 
                      key={item.id} 
                      onClick={() => handleOpenFinishModal(item)}
                      className={cn(
                        "hover:bg-teal-50/30 transition-colors cursor-pointer group",
                        item.status === 'Finalizado' && "opacity-60"
                      )}
                    >
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("w-8 h-8 patient-avatar text-[10px] bg-teal-400 group-hover:bg-teal-500 transition-colors")}>{initials}</div>
                          <span className="font-bold text-gray-700">{item.patientName}</span>
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="text-[11px] font-bold text-gray-700 flex items-center gap-1">
                          <Clock size={10} className="text-gray-400" /> {item.time}
                        </div>
                        <div className="text-[10px] font-black text-teal-600">R$ {item.value || 0}</div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={item.status === 'Finalizado' ? 'gray' : item.status === 'Confirmado' ? 'green' : (item.status === 'Pendente' ? 'amber' : 'red')}>
                            {item.status}
                          </Badge>
                          {item.paymentStatus === 'Pago' ? (
                            <CheckCircle2 size={16} className="text-teal-500" />
                          ) : (
                            <div className="text-[10px] font-black text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100">
                              PENDENTE
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr>
                    <td colSpan={3} className="py-10 text-center text-gray-400 italic">Nenhuma consulta nesta data.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Faturamento — 6 meses">
          <div className="h-48 mb-4">
            {DASHBOARD_CHART_DATA.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DASHBOARD_CHART_DATA}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#888' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fdfb' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {DASHBOARD_CHART_DATA.map((_entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === DASHBOARD_CHART_DATA.length - 1 ? '#1D9E75' : '#9FE1CB'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-300 gap-2 border-2 border-dashed border-gray-50 rounded-2xl">
                <TrendingUp size={32} className="opacity-20" />
                <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Aguardando dados reais</p>
              </div>
            )}
          </div>
            <div className="flex flex-col sm:flex-row flex-wrap gap-4 md:gap-8 pt-4 border-t border-gray-100">
              <div className="flex-1 min-w-[120px]">
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Ticket médio</div>
                <div className="font-display font-bold text-gray-700 text-lg">R$ 0</div>
              </div>
              <div className="flex-1 min-w-[120px]">
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Procedimentos</div>
                <div className="font-display font-bold text-gray-700 text-lg">{appointments.length}</div>
              </div>
              <div className="flex-1 min-w-[120px]">
                <div className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Total de pacientes</div>
                <div className="font-display font-bold text-gray-700 text-lg">{patients.length}</div>
              </div>
            </div>
        </Card>
      </div>

      <Card title="Alertas e Notificações" headerAction={<Badge variant="gray">{patients.filter(p => p.status === 'Inadimplente').length + lowStockItems.length} alertas</Badge>}>
        <div className="space-y-3">
          {patients.filter(p => p.status === 'Inadimplente').length > 0 && (
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-red-50 border border-red-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <AlertCircle size={20} className="text-red-400" />
                </div>
                <div>
                  <div className="text-sm font-bold text-red-800">
                    {patients.filter(p => p.status === 'Inadimplente').length} pacientes com pendências financeiras
                  </div>
                  <div className="text-xs text-red-600/70">Acompanhe na aba de Cobranças</div>
                </div>
              </div>
              <Button variant="danger" className="py-1.5 px-3 text-xs" onClick={() => onNavigate?.('cobrancas')}>Ver Cobranças</Button>
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Package size={20} className="text-amber-500" />
                </div>
                <div>
                  <div className="text-sm font-bold text-amber-800">
                    {lowStockItems.length} materiais com estoque baixo
                  </div>
                  <div className="text-xs text-amber-600/70">Reposição urgente recomendada</div>
                </div>
              </div>
              <Button variant="teal" className="py-1.5 px-3 text-xs bg-amber-500 hover:bg-amber-600 text-white border-none" onClick={() => onNavigate?.('estoque')}>Ver Estoque</Button>
            </div>
          )}

          {patients.filter(p => p.status === 'Inadimplente').length === 0 && lowStockItems.length === 0 && (
            <div className="py-10 text-center flex flex-col items-center justify-center gap-2 border-2 border-dashed border-gray-50 rounded-2xl">
              <div className="p-3 bg-gray-50 rounded-full text-gray-300">✓</div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">Tudo em dia no consultório</p>
            </div>
          )}
        </div>
      </Card>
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
