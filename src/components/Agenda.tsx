import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, CheckCircle2, DollarSign, Clock, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, cn, Modal, Input } from './UI';
import { useApp } from '../context/AppContext';

export function Agenda() {
  const { appointments, addAppointment, patients, completeAppointment } = useApp();
  const [currentDate] = useState(new Date()); 

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFinishModalOpen, setIsFinishModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [finishData, setFinishData] = useState({
    evolution: '',
    paid: true
  });
  const [formData, setFormData] = useState({
    patientId: '',
    time: '08:00',
    procedure: '',
    date: new Date().toISOString().split('T')[0],
    value: ''
  });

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
      .map(a => ({
        id: a.id,
        time: a.time,
        name: a.patientName,
        procedure: a.procedure,
        status: a.status,
        value: a.value,
        paymentStatus: a.paymentStatus
      }));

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

    setIsModalOpen(false);
    setFormData({ patientId: '', time: '08:00', procedure: '', date: new Date().toISOString().split('T')[0], value: '' });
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

  const handleWaitlistSchedule = (patient: any) => {
    setFormData({
      ...formData,
      patientId: patient.id.toString(),
      procedure: patient.trat
    });
    setIsModalOpen(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Agenda</h1>
          <p className="text-gray-400 text-sm mt-1">Gestão de horários e produtividade clínica</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg overflow-hidden border border-gray-200 bg-white">
            <button className="p-2 hover:bg-gray-50 border-r border-gray-100"><ChevronLeft size={18} /></button>
            <button className="px-4 py-2 font-medium text-sm hover:bg-gray-50">Hoje</button>
            <button className="p-2 hover:bg-gray-50 border-l border-gray-100"><ChevronRight size={18} /></button>
          </div>
          <Button variant="teal" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Agendar
          </Button>
        </div>
      </div>

      <Card className="p-2 md:p-6">
        <div className="grid grid-cols-7 gap-1 md:gap-4 overflow-x-auto min-w-[600px] lg:min-w-0 pb-4 lg:pb-0">
          {days.map(day => (
            <div key={day} className="text-center pb-2 md:pb-4 text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">{day}</div>
          ))}
          {weekData.map((data, idx) => (
            <div 
              key={idx} 
              className={cn(
                "min-h-[160px] border border-gray-100 rounded-2xl p-3 flex flex-col gap-2 transition-all",
                data.today ? "border-teal-400 border-2 ring-4 ring-teal-50" : "bg-white",
                data.empty && "bg-gray-50/50 opacity-60"
              )}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  "font-display font-bold text-sm",
                  data.today ? "w-6 h-6 bg-teal-400 text-white rounded-full flex items-center justify-center" : "text-gray-400"
                )}>
                  {data.day}
                </span>
              </div>
              
              <div className="space-y-1.5 overflow-hidden">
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
                    <div className="flex justify-between items-center opacity-60">
                      <span className="uppercase text-[8px] font-black">{app.procedure}</span>
                      {app.paymentStatus === 'Pago' ? (
                        <CheckCircle2 size={10} className="text-teal-400" />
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
        title="Assistente de Fechamento"
      >
        <form onSubmit={handleFinishAppointment} className="space-y-6">
          <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100">
            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Paciente em atendimento</p>
            <p className="font-bold text-gray-800">{selectedAppointment?.name}</p>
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
            <Button type="submit" variant="teal" className="flex-1 py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              Finalizar e Salvar
            </Button>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Agendar Consulta"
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
            <input 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
              placeholder="Ex: Limpeza, Canal..."
              value={formData.procedure}
              onChange={(e) => setFormData({...formData, procedure: e.target.value})}
            />
          </div>
          <div className="flex gap-3 pt-6">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-3" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-3 shadow-lg shadow-teal-100">Confirmar Agendamento</Button>
          </div>
        </form>
      </Modal>

      <Card title="Lista de espera" headerAction={<Badge variant="gray">0 aguardando</Badge>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left bg-gray-50/50 rounded-lg">
              <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <th className="py-3 px-4">Paciente</th>
                <th className="py-3 px-4">Motivo</th>
                <th className="py-3 px-4 text-center">Preferência</th>
                <th className="py-3 px-4 text-center">Desde</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td colSpan={5} className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">
                  Nenhum paciente na lista de espera
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
