import React, { useState } from 'react';
import { Plus, FileText, AlertCircle, Phone, MessageSquare, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, Modal, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { MESSAGE_TEMPLATES, getWhatsAppLink } from '../lib/messages';
import { InstallmentPlan } from '../types';

export function Cobrancas() {
  const { 
    patients, 
    appointments, 
    installments, 
    addInstallmentPlan, 
    payInstallment, 
    transactions,
    confirmPayment,
    updateInstallmentPlan,
    budgets,
    updateBudget
  } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<InstallmentPlan | null>(null);
  const [editingPlan, setEditingPlan] = useState<InstallmentPlan | null>(null);
  
  const [formData, setFormData] = useState({
    patientId: '',
    appointmentId: '',
    treatment: '',
    parcels: '5',
    value: '',
    dueDate: new Date().toISOString().split('T')[0]
  });

  const handlePatientChange = (patientId: string) => {
    setFormData({ ...formData, patientId, appointmentId: '', treatment: '', value: '' });
  };

  const handleAppointmentChange = (appId: string) => {
    const app = appointments.find(a => a.id === Number(appId));
    if (app) {
      setFormData({
        ...formData,
        appointmentId: appId,
        treatment: app.procedure,
        value: (app.value || 0).toString()
      });
    }
  };

  const pendingAppointments = appointments.filter(a => 
    a.patientId === Number(formData.patientId) && 
    (a.paymentStatus === 'Pendente' || a.paymentStatus === undefined) &&
    a.status === 'Finalizado'
  );

  const handleEditPlan = (e: React.MouseEvent, plan: InstallmentPlan) => {
    e.stopPropagation(); // Avoid opening details modal
    setEditingPlan(plan);
    setFormData({
      patientId: plan.patientId.toString(),
      appointmentId: plan.appointmentId?.toString() || '',
      treatment: plan.treatment,
      parcels: plan.parcelsCount.toString(),
      value: plan.totalValue.toString(),
      dueDate: plan.nextDueDate
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPlan(null);
    setFormData({ patientId: '', appointmentId: '', treatment: '', parcels: '5', value: '', dueDate: new Date().toISOString().split('T')[0] });
  };

  // Calculate schedule for a plan
  const getSchedule = (plan: InstallmentPlan) => {
    const schedule = [];
    const parcelValue = plan.totalValue / plan.parcelsCount;
    const baseDate = new Date(plan.nextDueDate);
    
    for (let i = 0; i < plan.parcelsCount; i++) {
      const date = new Date(baseDate);
      date.setMonth(baseDate.getMonth() + i);
      const isPaid = i < plan.paidParcels;
      const isOverdue = !isPaid && date < new Date();
      
      schedule.push({
        number: i + 1,
        date: date.toLocaleDateString('pt-BR'),
        value: parcelValue,
        status: isPaid ? 'Pago' : (isOverdue ? 'Vencido' : 'Pendente'),
        rawDate: date
      });
    }
    return schedule;
  };

  const handleOpenDetails = (plan: InstallmentPlan) => {
    setSelectedPlan(plan);
    setIsDetailModalOpen(true);
  };

  // Calculate Stats
  const overdueCount = installments.filter(i => i.status === 'Atrasado').length;
  
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const receivedThisMonth = transactions
    .filter(t => {
      const tDate = new Date(t.date);
      return t.type === 'income' && tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
    })
    .reduce((acc, t) => acc + t.amount, 0);

  // Combine Inadimplentes from Patients + Active Installments
  const inadimplentePatients = patients
    .filter(p => p.status === 'Inadimplente' && !installments.some(i => i.patientId === p.id && i.status !== 'Quitado'))
    .map(p => {
      const pendingAppointment = appointments.find(a => a.patientId === p.id && a.paymentStatus === 'Pendente');
      return {
        id: p.id,
        name: p.nome,
        tel: p.tel,
        trat: p.trat || 'Consulta Pendente',
        parcels: '1/1',
        due: p.ultima || 'N/A',
        status: 'Inadimplente' as const,
        color: 'red',
        initials: p.nome.split(' ').slice(0, 2).map(n => n[0]).join(''),
        value: pendingAppointment?.value || 0,
        type: 'patient_status'
      };
    });

  const activeInstallmentRows = installments
    .filter(i => i.status !== 'Quitado')
    .map(i => ({
      id: i.id,
      patientId: i.patientId,
      name: i.patientName,
      tel: patients.find(p => p.id === i.patientId)?.tel || '',
      trat: i.treatment,
      parcels: `${i.paidParcels}/${i.parcelsCount}`,
      due: i.nextDueDate,
      status: i.status,
      color: i.status === 'Atrasado' ? 'red' : 'amber',
      initials: i.patientName.split(' ').slice(0, 2).map(n => n[0]).join(''),
      value: i.totalValue / i.parcelsCount,
      type: 'installment',
      fullPlan: i
    }));

  const allCobrancas = [...inadimplentePatients, ...activeInstallmentRows];

  const handleCobrar = (patient: any) => {
    let msg = MESSAGE_TEMPLATES.atrasado
      .replace('[NOME]', patient.name)
      .replace('[PROCEDIMENTO]', patient.trat);
    
    window.open(getWhatsAppLink(patient.tel, msg), '_blank');
  };

  const handleLembrete = (patient: any) => {
    const nextDue = patient.due;
    const msg = `Olá ${patient.name}! Passando para lembrar do vencimento da sua parcela de tratamento (${patient.trat}) no dia ${nextDue}. Tudo certo por aí? 😊`;
    window.open(getWhatsAppLink(patient.tel, msg), '_blank');
  };

  const handlePay = (item: any) => {
    if (item.type === 'installment') {
      payInstallment(item.id);
    } else {
      // For simple inadimplentes, we'd need to find the specific appointment
      const pendingApp = appointments.find(a => a.patientId === item.id && a.paymentStatus === 'Pendente');
      if (pendingApp) {
        confirmPayment(pendingApp.id);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patientName = patients.find(p => p.id === Number(formData.patientId))?.nome || 'Paciente';
    
    if (editingPlan) {
      updateInstallmentPlan(editingPlan.id, {
        patientId: Number(formData.patientId),
        appointmentId: formData.appointmentId ? Number(formData.appointmentId) : undefined,
        patientName: patientName,
        treatment: formData.treatment,
        totalValue: Number(formData.value),
        parcelsCount: Number(formData.parcels),
        nextDueDate: formData.dueDate
      });
    } else {
      addInstallmentPlan({
        patientId: Number(formData.patientId),
        appointmentId: formData.appointmentId ? Number(formData.appointmentId) : undefined,
        patientName: patientName,
        treatment: formData.treatment,
        totalValue: Number(formData.value),
        parcelsCount: Number(formData.parcels),
        startDate: new Date().toISOString().split('T')[0],
        nextDueDate: formData.dueDate
      });
    }

    handleCloseModal();
  };

  const pendingBudgets = budgets.filter(b => b.status === 'Aberto');

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Cobranças</h1>
          <p className="text-gray-400 text-sm mt-1">Controle de parcelamentos e inadimplência</p>
        </div>
        <Button variant="teal" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Novo parcelamento
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center md:text-left border-gray-100 shadow-sm">
          <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Pendências ativas</div>
          <div className="font-display text-2xl font-extrabold text-gray-800 tracking-tight">{allCobrancas.length}</div>
        </Card>
        <Card className="text-center md:text-left border-gray-100 shadow-sm">
          <div className="text-[10px] font-black text-red-400 uppercase tracking-widest mb-1">Vencidos</div>
          <div className="font-display text-2xl font-extrabold text-red-500 tracking-tight">{overdueCount + inadimplentePatients.length}</div>
        </Card>
        <Card className="text-center md:text-left border-gray-100 shadow-sm">
          <div className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">A vencer</div>
          <div className="font-display text-2xl font-extrabold text-amber-600 tracking-tight">
            {activeInstallmentRows.filter(i => i.status === 'Ativo').length}
          </div>
        </Card>
        <Card className="text-center md:text-left border-teal-100 bg-teal-50/20 shadow-sm">
          <div className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Recebido (mês)</div>
          <div className="font-display text-2xl font-extrabold text-teal-700 tracking-tight">R$ {receivedThisMonth.toLocaleString('pt-BR')}</div>
        </Card>
      </div>

      <Card 
        title="Gestão de Débitos e Parcelamentos" 
        headerAction={
          <div className="flex gap-2">
            <Badge variant="red">{overdueCount + inadimplentePatients.length} alertas</Badge>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50/50 text-left border-b border-gray-100">
              <tr className="text-gray-400 font-bold uppercase text-[9px] tracking-widest">
                <th className="py-4 px-6">Paciente</th>
                <th className="py-4 px-6 hidden md:table-cell">Tratamento</th>
                <th className="py-4 px-6 text-center hidden sm:table-cell">Parcelas</th>
                <th className="py-4 px-6 text-center hidden lg:table-cell">Vencimento</th>
                <th className="py-4 px-6 text-center">Valor</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {allCobrancas.length > 0 ? allCobrancas.map((p, idx) => (
                <tr 
                  key={`${p.name}-${idx}`} 
                  className="hover:bg-gray-50/50 transition-colors group cursor-pointer"
                  onClick={() => p.type === 'installment' && handleOpenDetails(p.fullPlan)}
                >
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 patient-avatar text-[10px] bg-teal-500 ring-2 ring-white shadow-sm shrink-0">{p.initials}</div>
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-800 tracking-tight leading-tight">{p.name}</span>
                        <span className="text-[10px] text-gray-400 md:hidden">{p.trat} • Parcela {p.parcels}</span>
                        <span className={cn(
                          "text-[10px] font-bold lg:hidden",
                          p.status === 'Inadimplente' || p.status === 'Atrasado' ? "text-red-500" : "text-amber-600"
                        )}>Vence: {p.due}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-gray-600 font-medium hidden md:table-cell">{p.trat}</td>
                  <td className="py-4 px-6 text-center font-bold text-gray-400 hidden sm:table-cell">{p.parcels}</td>
                  <td className={cn(
                    "py-4 px-6 text-center font-extrabold hidden lg:table-cell",
                    p.status === 'Inadimplente' || p.status === 'Atrasado' ? "text-red-500" : "text-amber-600"
                  )}>
                    {p.due}
                  </td>
                  <td className="py-4 px-6 text-center">
                    <div className="font-display font-bold text-gray-700 text-sm md:text-base">R$ {p.value.toLocaleString('pt-BR')}</div>
                  </td>
                  <td className="py-4 px-6 text-center">
                    <Badge variant={p.color as any} className="scale-75 sm:scale-100">{p.status}</Badge>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                      {p.type === 'installment' && (
                        <button 
                          className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-all font-bold text-xs"
                          onClick={(e) => handleEditPlan(e, p.fullPlan)}
                          title="Editar Plano"
                        >
                          EDITAR
                        </button>
                      )}
                      <button 
                        className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition-all"
                        onClick={() => handlePay(p)}
                        title="Receber Parcela"
                      >
                        <CheckCircle2 size={18} />
                      </button>
                      <button 
                        className="p-2 hover:bg-teal-50 rounded-lg text-teal-600 transition-all"
                        onClick={() => handleLembrete(p)}
                        title="Enviar Lembrete"
                      >
                        <MessageSquare size={18} />
                      </button>
                      {(p.status === 'Inadimplente' || p.status === 'Atrasado') && (
                        <button 
                          className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-all"
                          onClick={() => handleCobrar(p)}
                          title="Cobrar Agora"
                        >
                          <Phone size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center opacity-30 grayscale">
                      <AlertCircle size={40} className="text-gray-300 mb-2" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nenhuma cobrança ativa no momento</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card 
          className="lg:col-span-2" 
          title="Recuperação de Pacientes (Leads)"
          headerAction={<Badge variant="teal">{pendingBudgets.length} em aberto</Badge>}
        >
          <div className="space-y-4">
            <p className="text-xs text-gray-400 font-medium leading-relaxed">
              Pacientes que receberam orçamentos mas ainda não fecharam o tratamento.
            </p>
            
            <div className="space-y-2">
              {pendingBudgets.length > 0 ? pendingBudgets.map(budget => {
                const patient = patients.find(p => p.id === budget.patientId);
                return (
                  <div key={budget.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 border border-transparent hover:border-teal-100 hover:bg-white transition-all group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-black text-xs">
                        {budget.patientName.split(' ')[0][0]}
                      </div>
                      <div>
                        <div className="font-bold text-gray-800 text-sm">{budget.patientName}</div>
                        <div className="text-[10px] text-gray-400 flex items-center gap-2 font-bold uppercase tracking-widest">
                          {budget.description} • {budget.date}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        className="p-2 hover:bg-teal-50 rounded-lg text-teal-600 transition-all flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
                        onClick={() => {
                          const msg = `Olá ${budget.patientName}! Gostaria de saber se ficou com alguma dúvida sobre o orçamento que enviamos no dia ${budget.date}. Estamos aqui para ajudar! 😊`;
                          window.open(`https://wa.me/55${patient?.tel.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                        }}
                      >
                        <MessageSquare size={16} /> RECUPERAR
                      </button>
                      <button 
                        className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition-all text-[10px] font-black uppercase tracking-widest"
                        onClick={() => updateBudget(budget.id, { status: 'Aprovado' })}
                      >
                        FECHOU
                      </button>
                    </div>
                  </div>
                );
              }) : (
                <div className="py-10 text-center opacity-40 grayscale flex flex-col items-center gap-2">
                  <FileText size={32} className="text-gray-300" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nenhum orçamento pendente</p>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card title="Dica do Especialista">
          <div className="space-y-4">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
              <div className="flex items-center gap-2 text-amber-600 mb-2">
                <AlertCircle size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">Aumente sua Conversão</span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed font-medium">
                Pacientes que não fecham na hora têm **70% mais chances** de fechar se você entrar em contato em até 48 horas. Use o botão de recuperação!
              </p>
            </div>
            
            <div className="p-4 bg-teal-50 rounded-2xl border border-teal-100">
              <div className="flex items-center gap-2 text-teal-600 mb-2">
                <CheckCircle2 size={18} />
                <span className="text-[10px] font-black uppercase tracking-widest">Ticket Médio</span>
              </div>
              <p className="text-xs text-teal-800 leading-relaxed font-medium">
                Oferecer parcelamento em tratamentos acima de R$ 500 aumenta em **2.5x** o aceite de orçamentos.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingPlan ? "Editar Parcelamento" : "Novo Parcelamento"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100 mb-2">
            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Configuração de Venda</p>
            <p className="text-xs text-gray-500 leading-relaxed">Registre um plano de pagamento parcelado para um tratamento realizado.</p>
          </div>

          <Select 
            label="Paciente *"
            required
            value={formData.patientId}
            onChange={(e) => handlePatientChange(e.target.value)}
            options={[
              { value: '', label: 'Selecione um paciente...' },
              ...patients.map(p => ({ value: p.id.toString(), label: p.nome }))
            ]}
          />

          {pendingAppointments.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1 font-sans">Agendamento Pendente</label>
              <select 
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm"
                value={formData.appointmentId}
                onChange={(e) => handleAppointmentChange(e.target.value)}
              >
                <option value="">Nenhum agendamento vinculado</option>
                {pendingAppointments.map(app => (
                  <option key={app.id} value={app.id}>{app.date} - {app.procedure} (R$ {app.value})</option>
                ))}
              </select>
              <p className="text-[10px] text-gray-400 italic pl-1">Vincular evita duplicar valores no financeiro.</p>
            </div>
          )}

          <Input 
            label="Tratamento *"
            required
            placeholder="Ex: Implante dentário"
            value={formData.treatment}
            onChange={(e) => setFormData({...formData, treatment: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Qtd. Parcelas"
              type="number"
              min="1"
              value={formData.parcels}
              onChange={(e) => setFormData({...formData, parcels: e.target.value})}
            />
            <Input 
              label="Valor Total (R$)"
              type="number"
              required
              placeholder="0.00"
              value={formData.value}
              onChange={(e) => setFormData({...formData, value: e.target.value})}
            />
          </div>
          <Input 
            label="Data 1º Vencimento *"
            type="date"
            required
            value={formData.dueDate}
            onChange={(e) => setFormData({...formData, dueDate: e.target.value})}
          />
          
          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">Registrar Plano</Button>
          </div>
        </form>
      </Modal>
      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Plano de Pagamentos"
      >
        {selectedPlan && (
          <div className="space-y-6">
            <div className="bg-teal-50/50 p-6 rounded-[32px] border border-teal-100 mb-2">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Paciente</p>
                  <p className="font-display text-xl font-extrabold text-gray-800">{selectedPlan.patientName}</p>
                </div>
                <Badge variant={selectedPlan.status === 'Quitado' ? 'green' : (selectedPlan.status === 'Atrasado' ? 'red' : 'amber')}>
                  {selectedPlan.status}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Tratamento</p>
                  <p className="text-sm font-bold text-gray-600">{selectedPlan.treatment}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Total Contratado</p>
                  <p className="text-sm font-bold text-gray-800">R$ {selectedPlan.totalValue.toLocaleString('pt-BR')}</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <p className="text-xs font-black text-gray-400 uppercase tracking-widest pl-1 mb-2">Cronograma de Parcelas</p>
              {getSchedule(selectedPlan).map((parcel) => (
                <div 
                  key={parcel.number}
                  className={cn(
                    "flex underline-none items-center justify-between p-4 rounded-2xl border transition-all",
                    parcel.status === 'Pago' ? "bg-gray-50/50 border-gray-100 opacity-60" : 
                    (parcel.status === 'Vencido' ? "bg-red-50 border-red-100 shadow-sm" : "bg-white border-gray-100 shadow-sm")
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-black",
                      parcel.status === 'Pago' ? "bg-green-100 text-green-600" : 
                      (parcel.status === 'Vencido' ? "bg-red-500 text-white animate-pulse" : "bg-gray-100 text-gray-400")
                    )}>
                      {parcel.number}
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Vencimento</div>
                      <div className={cn(
                        "text-sm font-bold",
                        parcel.status === 'Vencido' ? "text-red-500" : "text-gray-700"
                      )}>{parcel.date}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-display font-black text-gray-800">R$ {parcel.value.toLocaleString('pt-BR')}</div>
                    <Badge variant={parcel.status === 'Pago' ? 'green' : (parcel.status === 'Vencido' ? 'red' : 'gray')} className="text-[8px] py-0 px-1.5 mt-1 border-none shadow-none">
                      {parcel.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>

            {selectedPlan.status !== 'Quitado' && (
              <div className="pt-6 border-t border-gray-50 flex gap-3">
                <Button 
                  variant="teal" 
                  className="flex-1 py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold"
                  onClick={() => {
                    payInstallment(selectedPlan.id);
                    setIsDetailModalOpen(false);
                  }}
                >
                  <CheckCircle2 size={18} className="mr-2" /> Receber Próxima Parcela
                </Button>
                <Button 
                  variant="ghost" 
                  className="py-4 px-6 rounded-2xl border border-gray-100"
                  onClick={() => handleCobrar({ name: selectedPlan.patientName, tel: patients.find(p => p.id === selectedPlan.patientId)?.tel || '', trat: selectedPlan.treatment })}
                >
                  <MessageSquare size={18} />
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
