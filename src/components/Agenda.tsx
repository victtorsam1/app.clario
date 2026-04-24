import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CheckCircle2, DollarSign, Clock, AlertCircle, Users, Trash2, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, cn, Modal, Input, Select } from './UI';
import { useApp } from '../context/AppContext';

export function Agenda() {
  const { appointments, addAppointment, updateAppointment, deleteAppointment, patients, completeAppointment, waitlist, addToWaitlist, removeFromWaitlist, procedures, professionals } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date()); 
  const [filterProfessionalId, setFilterProfessionalId] = useState<string>('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [isWaitlistModalOpen, setIsWaitlistModalOpen] = useState(false);
  
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [editingAppointmentId, setEditingAppointmentId] = useState<number | null>(null);
  const [finishData, setFinishData] = useState({
    evolution: '',
    paid: true
  });
  const [formData, setFormData] = useState({
    patientId: '',
    time: '08:00',
    procedure: '',
    date: new Date().toISOString().split('T')[0],
    value: '',
    professionalId: ''
  });

  const [waitlistFormData, setWaitlistFormData] = useState({
    patientId: '',
    procedure: '',
    notes: '',
    preference: 'Qualquer horário'
  });

  const handleNavigate = (direction: 'prev' | 'next' | 'today' | 'yesterday' | 'tomorrow' | 'prevMonth' | 'nextMonth' | 'prevYear' | 'nextYear' | Date) => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') newDate.setDate(currentDate.getDate() - 1);
    else if (direction === 'next') newDate.setDate(currentDate.getDate() + 1);
    else if (direction === 'today') newDate.setTime(new Date().getTime());
    else if (direction === 'yesterday') newDate.setDate(new Date().getDate() - 1);
    else if (direction === 'tomorrow') newDate.setDate(new Date().getDate() + 1);
    else if (direction === 'prevMonth') newDate.setMonth(currentDate.getMonth() - 1);
    else if (direction === 'nextMonth') newDate.setMonth(currentDate.getMonth() + 1);
    else if (direction === 'prevYear') newDate.setFullYear(currentDate.getFullYear() - 1);
    else if (direction === 'nextYear') newDate.setFullYear(currentDate.getFullYear() + 1);
    else if (direction instanceof Date) newDate.setTime(direction.getTime());
    
    setCurrentDate(newDate);
  };

  const handleDayClick = (date: Date) => {
    setCurrentDate(date);
  };

  const isFutureAppointment = (dateStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const date = new Date(dateStr + 'T00:00:00');
    return date > today;
  };

  const handleOpenAddModal = (date?: Date) => {
    const targetDate = date || currentDate;
    setEditingAppointmentId(null);
    setFormData({
      patientId: '',
      time: '08:00',
      procedure: '',
      date: targetDate.toISOString().split('T')[0],
      value: '',
      professionalId: ''
    });
    setIsModalOpen(true);
  };

  // Upcoming appointments (next 7 days, including today)
  const upcomingAppointments = appointments
    .filter(a => {
      const aDate = new Date(a.date);
      const today = new Date();
      today.setHours(0,0,0,0);
      aDate.setHours(0,0,0,0);
      return aDate >= today && (aDate.getTime() - today.getTime()) <= 14 * 24 * 60 * 60 * 1000; // Show next 14 days
    })
    .sort((a,b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  
  // Calculate week data based on appointments and current week
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const dayDate = new Date(currentDate);
    // Find previous Sunday
    const dayOfWeek = currentDate.getDay();
    dayDate.setDate(currentDate.getDate() - dayOfWeek + i);
    const dateStr = dayDate.toISOString().split('T')[0];
    
    const dayAppointments = appointments
      .filter(a => a.date === dateStr)
      .filter(a => filterProfessionalId === 'all' || a.professionalId === filterProfessionalId)
      .map(a => {
        const prof = professionals.find(p => p.id === a.professionalId);
        return {
          id: a.id,
          time: a.time,
          name: a.patientName,
          procedure: a.procedure,
          status: a.status,
          value: a.value,
          paymentStatus: a.paymentStatus,
          patientId: a.patientId,
          professionalName: prof?.name || 'Clínica'
        };
      });

    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    return {
      date: dayDate,
      day: dayDate.getDate(),
      today: isToday,
      appointments: dayAppointments,
      empty: dayAppointments.length === 0
    };
  });

  const handleAddAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(formData.patientId));
    if (!patient) return;

    if (editingAppointmentId) {
      updateAppointment(editingAppointmentId, {
        patientId: patient.id,
        patientName: patient.nome,
        time: formData.time,
        date: formData.date,
        procedure: formData.procedure || 'Consulta',
        value: Number(formData.value) || 0,
        professionalId: formData.professionalId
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
        paymentStatus: 'Pendente',
        professionalId: formData.professionalId
      });
    }

    setIsModalOpen(false);
    setEditingAppointmentId(null);
    setFormData({ patientId: '', time: '08:00', procedure: '', date: new Date().toISOString().split('T')[0], value: '', professionalId: '' });
  };

  const handleWaitlistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(waitlistFormData.patientId));
    if (!patient) return;

    addToWaitlist({
      patientId: patient.id,
      patientName: patient.nome,
      procedure: waitlistFormData.procedure,
      notes: waitlistFormData.notes,
      preference: waitlistFormData.preference
    });

    setIsWaitlistModalOpen(false);
    setWaitlistFormData({ patientId: '', procedure: '', notes: '', preference: 'Qualquer horário' });
  };

  const handleOpenFinishModal = (app: any) => {
    if (app.status === 'Finalizado') return;
    const fullApp = appointments.find(a => a.id === app.id);
    setSelectedAppointment(fullApp || app);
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

  const handleScheduleFromWaitlist = (item: any) => {
    const procedure = procedures.find(p => p.name === item.procedure);
    setFormData({
      ...formData,
      patientId: item.patientId.toString(),
      procedure: item.procedure,
      value: procedure ? procedure.price.toString() : ''
    });
    removeFromWaitlist(item.id);
    setIsModalOpen(true);
  };

  const handleCancelAppointment = () => {
    if (selectedAppointment && confirm(`Deseja realmente cancelar a consulta de ${selectedAppointment.name}?`)) {
      deleteAppointment(selectedAppointment.id);
      setIsFinishModalOpen(false);
      setSelectedAppointment(null);
    }
  };

  const handleReschedule = () => {
    if (selectedAppointment) {
      setEditingAppointmentId(selectedAppointment.id);
      setFormData({
        patientId: selectedAppointment.patientId.toString(),
        time: selectedAppointment.time,
        procedure: selectedAppointment.procedure,
        date: selectedAppointment.date,
        value: selectedAppointment.value.toString(),
        professionalId: selectedAppointment.professionalId || ''
      });
      setIsFinishModalOpen(false);
      setIsModalOpen(true);
    }
  };

  const handleProcedureChange = (name: string) => {
    const procedure = procedures.find(p => p.name === name);
    if (procedure) {
      setFormData({
        ...formData,
        procedure: name,
        value: procedure.price.toString()
      });
    } else {
      setFormData({ ...formData, procedure: name });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Agenda</h1>
            <p className="text-gray-400 text-sm mt-1">Gestão de horários e produtividade clínica</p>
          </div>
          <div className="h-10 w-px bg-gray-100 hidden md:block" />
          <select 
            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs font-black text-gray-500 uppercase tracking-widest outline-none focus:border-teal-400 shadow-sm"
            value={filterProfessionalId}
            onChange={(e) => setFilterProfessionalId(e.target.value)}
          >
            <option value="all">Sincronizar Todos</option>
            {professionals.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg overflow-hidden border border-gray-200 bg-white">
            <button 
              onClick={() => handleNavigate('prev')}
              className="p-2 hover:bg-gray-50 border-r border-gray-100"
            >
              <ChevronLeft size={18} />
            </button>
            <button 
              onClick={() => handleNavigate('yesterday')}
              className="px-3 py-2 font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 text-gray-400"
            >
              Ontem
            </button>
            <button 
              onClick={() => handleNavigate('today')}
              className="px-4 py-2 font-black text-[10px] uppercase tracking-widest hover:bg-teal-50 text-teal-600 bg-teal-50/30"
            >
              Hoje
            </button>
            <button 
              onClick={() => handleNavigate('tomorrow')}
              className="px-3 py-2 font-black text-[10px] uppercase tracking-widest hover:bg-gray-50 text-gray-400"
            >
              Amanhã
            </button>
            <button 
              onClick={() => handleNavigate('next')}
              className="p-2 hover:bg-gray-50 border-l border-gray-100"
            >
              <ChevronRight size={18} />
            </button>
          </div>
          <Button variant="outline" onClick={() => setIsWaitlistModalOpen(true)} className="hidden md:flex">
            <Clock size={16} /> Fila de Espera ({waitlist.length})
          </Button>
          <Button variant="teal" onClick={() => handleOpenAddModal()}>
            <Plus size={16} /> Agendar
          </Button>
        </div>
      </div>

      <Card className="p-2 md:p-6 overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 px-2">
          <div className="flex items-center gap-2 md:gap-4">
            <div className="flex items-center gap-1">
              <button 
                onClick={() => handleNavigate('prevMonth')}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                title="Mês anterior"
              >
                <ChevronLeft size={16} />
              </button>
              <h2 className="font-display font-black text-lg md:text-2xl text-gray-800 min-w-[160px] text-center md:text-left">
                {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).toUpperCase()}
              </h2>
              <button 
                onClick={() => handleNavigate('nextMonth')}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 transition-colors"
                title="Próximo mês"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            {new Date().getMonth() === currentDate.getMonth() && new Date().getFullYear() === currentDate.getFullYear() ? (
              <Badge variant="teal">Mês Atual</Badge>
            ) : (
              <Badge variant="gray">Navegação</Badge>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
             <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
               <button 
                onClick={() => handleNavigate('prevYear')}
                className="px-3 py-1.5 text-[9px] font-black hover:bg-white hover:shadow-sm rounded-lg transition-all"
               >
                -1 ANO
               </button>
               <button 
                onClick={() => handleNavigate('nextYear')}
                className="px-3 py-1.5 text-[9px] font-black hover:bg-white hover:shadow-sm rounded-lg transition-all"
               >
                +1 ANO
               </button>
             </div>
             <div className="h-4 w-px bg-gray-200 mx-1" />
             <input 
              type="date"
              className="px-3 py-2 text-[10px] font-black border border-gray-200 rounded-xl outline-none focus:border-teal-400"
              value={currentDate.toISOString().split('T')[0]}
              onChange={(e) => handleNavigate(new Date(e.target.value + 'T00:00:00'))}
             />
          </div>
        </div>
        
        <div className="grid grid-cols-7 gap-1 md:gap-4 overflow-x-auto min-w-[600px] lg:min-w-0 pb-4 lg:pb-0">
          {days.map(day => (
            <div key={day} className="text-center pb-2 md:pb-4 text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">{day}</div>
          ))}
          {weekData.map((data, idx) => (
            <div 
              key={idx} 
              className={cn(
                "min-h-[220px] border border-gray-100 rounded-2xl p-3 flex flex-col gap-2 transition-all group cursor-pointer relative",
                data.today ? "border-teal-400 border-2 ring-4 ring-teal-50" : "bg-white hover:border-teal-200",
                data.empty && "bg-gray-50/50 opacity-60"
              )}
              onClick={() => handleDayClick(data.date)}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={cn(
                  "font-display font-bold text-sm",
                  data.today ? "w-7 h-7 bg-teal-400 text-white rounded-full flex items-center justify-center shadow-lg shadow-teal-100" : "text-gray-400 group-hover:text-teal-500"
                )}>
                  {data.day}
                </span>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenAddModal(data.date);
                  }}
                  className="w-6 h-6 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-teal-500 hover:text-white"
                >
                  <Plus size={14} />
                </button>
              </div>
              
              <div className="space-y-1.5 overflow-hidden flex-1">
                {data.appointments.map((app, i) => (
                  <div 
                    key={i} 
                    onClick={() => handleOpenFinishModal(app)}
                    className={cn(
                      "text-[10px] p-2 rounded-xl font-medium leading-tight cursor-pointer hover:scale-102 hover:shadow-md transition-all border",
                      app.status === 'Finalizado' ? "bg-gray-100 text-gray-400 border-gray-200" :
                      app.status === 'Confirmado' ? "bg-teal-50 text-teal-700 border-teal-100" :
                      app.status === 'Pendente' ? "bg-amber-50 text-amber-700 border-amber-100" :
                      "bg-blue-50 text-blue-700 border-blue-100"
                    )}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-black opacity-70 flex items-center gap-1">
                        <Clock size={10} /> {app.time}
                      </span>
                      {app.status === 'Finalizado' ? (
                        <CheckCircle2 size={12} className="text-teal-500" />
                      ) : (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            const patient = patients.find(p => p.id === app.patientId);
                            if (patient) {
                              const msg = `Olá ${patient.nome}, aqui é da Clario.app. Confirmamos seu horário hoje às ${app.time} para ${app.procedure}?`;
                              window.open(`https://wa.me/55${patient.tel.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                            }
                          }}
                          className="text-teal-500 hover:scale-110 transition-transform"
                          title="Confirmar via WhatsApp"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                        </button>
                      )}
                    </div>
                    <div className="truncate font-bold mb-1">{app.name}</div>
                    <div className="text-[8px] font-black text-teal-600/60 uppercase mb-1 flex items-center gap-1">
                      <Users size={8} /> {app.professionalName}
                    </div>
                    <div className="flex justify-between items-center opacity-60">
                      <span className="uppercase text-[8px] font-black">{app.procedure}</span>
                      {app.paymentStatus === 'Pago' ? (
                        <CheckCircle2 size={10} className="text-teal-400" />
                      ) : app.paymentStatus === 'Parcelado' ? (
                        <div className="flex items-center gap-0.5 text-blue-500 font-bold text-[8px]">
                          <Clock size={8} /> PARCELADO
                        </div>
                      ) : (
                        <DollarSign size={10} className="text-amber-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal 
        isOpen={isFinishModalOpen} 
        onClose={() => setIsFinishModalOpen(false)} 
        title={isFutureAppointment(selectedAppointment?.date || '') ? "Gerenciar Consulta Futura" : "Assistente de Fechamento"}
      >
        <div className="space-y-6">
          <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100">
            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">
              {isFutureAppointment(selectedAppointment?.date || '') ? "Consulta Agendada" : "Paciente em atendimento"}
            </p>
            <p className="font-bold text-gray-800">{selectedAppointment?.name}</p>
            <p className="text-xs text-gray-500">{selectedAppointment?.procedure} • {selectedAppointment?.date} às {selectedAppointment?.time}</p>
          </div>

          {!isFutureAppointment(selectedAppointment?.date || '') ? (
            <form onSubmit={handleFinishAppointment} className="space-y-6">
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
                <Button type="button" variant="ghost" className="flex-1 py-4 rounded-2xl" onClick={() => setIsFinishModalOpen(false)}>Voltar</Button>
                <Button type="submit" variant="teal" className="flex-1 py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
                  Finalizar e Salvar
                </Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3">
                <AlertCircle className="text-amber-500 shrink-0" size={18} />
                <p className="text-xs text-amber-800 leading-relaxed">
                  Esta consulta está agendada para uma data futura. Você só poderá finalizá-la no dia do atendimento.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button 
                  variant="outline" 
                  className="flex-col h-auto py-6 gap-2"
                  onClick={handleReschedule}
                >
                  <Calendar size={20} className="text-teal-500" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Reagendar</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="flex-col h-auto py-6 gap-2 border-red-100 hover:bg-red-50 text-red-600"
                  onClick={handleCancelAppointment}
                >
                  <Trash2 size={20} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Cancelar</span>
                </Button>
              </div>
              
              <Button variant="ghost" className="w-full py-4 rounded-2xl mt-4" onClick={() => setIsFinishModalOpen(false)}>
                Fechar
              </Button>
            </div>
          )}
        </div>
      </Modal>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingAppointmentId ? "Reagendar Consulta" : "Agendar Consulta"}
      >
        <form onSubmit={handleAddAppointment} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Paciente *</label>
            <select 
              required
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm"
              value={formData.patientId}
              onChange={(e) => setFormData({...formData, patientId: e.target.value})}
            >
              <option value="">Selecione um paciente...</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Data *</label>
              <input 
                type="date"
                required
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Horário *</label>
              <input 
                type="time"
                required
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Valor (R$) *</label>
              <input 
                type="number"
                required
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                placeholder="0.00"
                value={formData.value}
                onChange={(e) => setFormData({...formData, value: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Procedimento</label>
            <select 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm"
              value={formData.procedure}
              onChange={(e) => handleProcedureChange(e.target.value)}
            >
              <option value="">Selecione um procedimento...</option>
              {procedures.map(p => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Profissional *</label>
            <select 
              required
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm"
              value={formData.professionalId}
              onChange={(e) => setFormData({...formData, professionalId: e.target.value})}
            >
              <option value="">Selecione um profissional...</option>
              {professionals.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 pt-6">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-3" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-3 shadow-lg shadow-teal-100">Confirmar Agendamento</Button>
          </div>
        </form>
      </Modal>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Fila de Próximas Consultas" headerAction={<Badge variant="teal">{upcomingAppointments.length} total</Badge>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left bg-gray-50/50 rounded-lg">
                <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                  <th className="py-3 px-4">Paciente</th>
                  <th className="py-3 px-4">Data/Hora</th>
                  <th className="py-3 px-4">Procedimento</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {upcomingAppointments.length > 0 ? upcomingAppointments.slice(0, 10).map(app => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4">
                      <div className="font-bold text-gray-800">{app.patientName}</div>
                      <div className="text-[10px] text-gray-400 flex items-center gap-1"><Users size={10} /> {app.professionalName}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className={cn(
                          "font-bold",
                          new Date(app.date).toDateString() === new Date().toDateString() ? "text-teal-600" : "text-gray-600"
                        )}>
                          {new Date(app.date).toDateString() === new Date().toDateString() ? 'HOJE' : new Date(app.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">{app.time}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs font-black text-gray-400 uppercase tracking-widest leading-tight">{app.procedure}</td>
                    <td className="py-4 px-4 text-right">
                       <Badge variant={app.status === 'Confirmado' ? 'green' : 'amber'}>{app.status}</Badge>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">
                      Nenhum agendamento futuro encontrado na base de dados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Fila de Espera (Vagas)" headerAction={<Badge variant="teal">{waitlist.length} aguardando</Badge>}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left bg-gray-50/50 rounded-lg">
                <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                  <th className="py-3 px-4">Paciente</th>
                  <th className="py-3 px-4">Motivo</th>
                  <th className="py-3 px-4 text-center">Preferência</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {waitlist.length > 0 ? waitlist.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-gray-800">{item.patientName}</td>
                    <td className="py-4 px-4 text-gray-500">{item.procedure}</td>
                    <td className="py-4 px-4 text-center">
                      <Badge variant="gray">{item.preference}</Badge>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" className="h-8 px-3 text-[10px] text-teal-600 font-black" onClick={() => handleScheduleFromWaitlist(item)}>
                          <Plus size={12} className="mr-1" /> AGENDAR
                        </Button>
                        <button className="text-red-400 hover:text-red-600 p-2" onClick={() => removeFromWaitlist(item.id)}>
                          <AlertCircle size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">
                      Lista de espera vazia
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal 
        isOpen={isWaitlistModalOpen} 
        onClose={() => setIsWaitlistModalOpen(false)} 
        title="Adicionar à Lista de Espera"
      >
        <form onSubmit={handleWaitlistSubmit} className="space-y-4">
          <Select 
            label="Paciente *"
            required
            value={waitlistFormData.patientId}
            onChange={(e) => setWaitlistFormData({...waitlistFormData, patientId: e.target.value})}
            options={[
              { value: '', label: 'Selecione um paciente...' },
              ...patients.map(p => ({ value: p.id.toString(), label: p.nome }))
            ]}
          />
          <Select 
            label="Procedimento de Interesse"
            value={waitlistFormData.procedure}
            onChange={(e) => setWaitlistFormData({...waitlistFormData, procedure: e.target.value})}
            options={[
              { value: '', label: 'Qualquer procedimento' },
              ...procedures.map(p => ({ value: p.name, label: p.name }))
            ]}
          />
          <Select 
            label="Preferência de Horário"
            value={waitlistFormData.preference}
            onChange={(e) => setWaitlistFormData({...waitlistFormData, preference: e.target.value})}
            options={[
              { value: 'Qualquer horário', label: 'Qualquer horário' },
              { value: 'Manhã', label: 'Manhã' },
              { value: 'Tarde', label: 'Tarde' },
              { value: 'Noite', label: 'Noite' }
            ]}
          />
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Observações</label>
            <textarea 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all text-sm"
              placeholder="Ex: Paciente tem urgência, informou que mora perto..."
              value={waitlistFormData.notes}
              onChange={(e) => setWaitlistFormData({...waitlistFormData, notes: e.target.value})}
            />
          </div>
          <div className="flex gap-3 pt-6">
            <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsWaitlistModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 font-bold shadow-lg shadow-teal-100">Adicionar à Lista</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
