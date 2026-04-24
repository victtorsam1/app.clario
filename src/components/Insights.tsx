import React from 'react';
import { TrendingUp, FileText, Calendar, MessageSquare, Gift, Clock } from 'lucide-react';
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
import { Button, Badge, Card, cn } from './UI';
import { useApp } from '../context/AppContext';
import { MESSAGE_TEMPLATES, getWhatsAppLink } from '../lib/messages';

export function Insights() {
  const { patients, appointments, transactions } = useApp();

  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const ticketMedio = transactions.length > 0 ? (income / transactions.filter(t => t.type === 'income').length) : 0;
  
  const currentMonth = new Date().getMonth();
  const currentDay = new Date().getDate();

  // Birthday calculation
  const birthdayPatients = patients.filter(p => {
    if (!p.birthDate) return false;
    const bDate = new Date(p.birthDate);
    return bDate.getMonth() === currentMonth;
  }).map(p => ({
    ...p,
    isToday: new Date(p.birthDate!).getDate() === currentDay && new Date(p.birthDate!).getMonth() === currentMonth,
    initials: p.nome.split(' ').slice(0, 2).map(n => n[0]).join('')
  }));

  // Inactive patients (more than 6 months without appointment)
  const inactivePatients = patients.filter(p => {
    const patientAppointments = appointments.filter(a => a.patientId === p.id && a.status === 'Finalizado');
    if (patientAppointments.length === 0) return true;
    
    const lastApp = patientAppointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
    const monthsSince = (new Date().getTime() - new Date(lastApp.date).getTime()) / (1000 * 60 * 60 * 24 * 30);
    return monthsSince > 6;
  });

  const handleWhatsApp = (p: any, type: 'birthday' | 'return') => {
    let msg = '';
    if (type === 'birthday') {
      msg = `Olá ${p.nome}! Toda a equipe da Clario passa para te desejar um feliz aniversário! Muita saúde e sorrisos! 🎉`;
    } else {
      msg = `Olá ${p.nome}, sentimos sua falta! Já faz um tempo que você não vem para sua revisão preventiva. Que tal agendarmos um horário?`;
    }
    window.open(getWhatsAppLink(p.tel, msg), '_blank');
  };

  const chartData = [
    { name: 'Sem 1', value: 0 },
    { name: 'Sem 2', value: 0 },
    { name: 'Sem 3', value: 0 },
    { name: 'Sem 4', value: income },
  ];

  const insightStats = [
    { label: 'Faturamento', value: `R$${(income/1000).toFixed(1)}k`, color: 'teal' },
    { label: 'Consultas', value: appointments.length.toString(), color: 'blue' },
    { label: 'Pacientes', value: patients.length.toString(), color: 'purple' },
    { label: 'Ticket médio', value: `R$${Math.round(ticketMedio)}`, color: 'amber' },
  ];

  const proceduresCount = appointments.reduce((acc, curr) => {
    acc[curr.procedure] = (acc[curr.procedure] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedProcedures = Object.entries(proceduresCount)
    .sort((a, b) => (b[1] as number) - (a[1] as number))
    .slice(0, 5)
    .map(([label, val]) => ({
      label,
      val,
      percent: appointments.length > 0 ? Math.round(((val as number) / appointments.length) * 100) : 0,
      color: label === 'Limpeza' ? 'bg-teal-400' : (label === 'Canal' ? 'bg-coral-400' : 'bg-blue-400')
    }));

  const handleSendToAll = () => {
    alert('Funcionalidade disponível apenas após cadastro de pacientes reais');
  };

  const handleExportIns = () => {
    alert('Gere dados para exportar relatórios');
  };

  // Professional Production Report
  const { professionals } = useApp();
  const professionalProduction = professionals.map(prof => {
    const profAppointments = appointments.filter(a => a.professionalId === prof.id && (a.status === 'Confirmado' || (a.status as any) === 'Finalizado'));
    const totalProduction = profAppointments.reduce((acc, a) => acc + (a.value || 0), 0);
    const commission = (totalProduction * prof.commission) / 100;
    
    return {
      ...prof,
      production: totalProduction,
      commission,
      count: profAppointments.length
    };
  }).sort((a, b) => b.production - a.production);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6 pb-20"
    >
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800 tracking-tight leading-none mb-1">
            Análise de Performance
          </h1>
          <p className="text-gray-400 text-sm font-medium">Relatórios baseados na atividade real da conta</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={handleExportIns} disabled={transactions.length === 0}>Exportar PDF</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {insightStats.map(s => (
          <Card key={s.label} className="p-4 flex flex-col justify-center text-center hover:border-teal-100 transition-colors">
            <div className="text-[9px] font-black text-gray-300 uppercase tracking-widest mb-1.5 leading-tight">{s.label}</div>
            <div className="font-display text-xl font-extrabold text-gray-800 tracking-tight">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Procedimentos mais realizados">
          <div className="space-y-5">
            {sortedProcedures.length > 0 ? sortedProcedures.map(item => (
              <div key={item.label} className="group">
                <div className="flex justify-between mb-1.5 items-end">
                  <span className="text-sm font-bold text-gray-600 group-hover:text-gray-900 transition-colors">{item.label}</span>
                  <span className="text-xs font-extrabold text-gray-800">{item.val}x</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percent}%` }}
                    className={cn("h-full rounded-full ring-2 ring-white/50 shadow-sm", item.color || 'bg-gray-400')} 
                  />
                </div>
              </div>
            )) : (
              <div className="text-center py-10 text-gray-300 italic text-xs font-bold uppercase tracking-widest">
                Aguardando primeiros dados
              </div>
            )}
          </div>
        </Card>

        <Card title="Faturamento por semana">
          <div className="h-56">
            {income > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 11, fill: '#888', fontWeight: 600 }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fdfb' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 40px rgba(0,0,0,0.08)' }}
                  />
                  <Bar dataKey="value">
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.value > 0 ? '#1D9E75' : '#E5E7EB'} 
                        radius={[6, 6, 0, 0]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border-2 border-dashed border-gray-50 rounded-3xl text-gray-300 font-black uppercase tracking-tighter text-[10px]">
                Nenhum dado financeiro registrado
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recuperação de Pacientes" headerAction={<Badge variant={inactivePatients.length > 0 ? "amber" : "gray"}>{inactivePatients.length} ausentes</Badge>}>
          <p className="text-xs text-gray-400 mb-4 font-medium -mt-2">Pacientes sem retorno há mais de 6 meses</p>
          <div className="overflow-x-auto border rounded-2xl border-gray-50 max-h-[300px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-sm">
              <thead className="bg-gray-50/50 sticky top-0 z-10 backdrop-blur-sm">
                <tr className="text-left text-gray-400 font-bold uppercase text-[9px] tracking-widest">
                  <th className="py-2.5 px-4 font-black text-teal-600">Paciente</th>
                  <th className="py-2.5 px-4 text-right font-black">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {inactivePatients.length > 0 ? inactivePatients.map(p => (
                  <tr key={p.id} className="hover:bg-teal-50/30 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-amber-400" />
                        <span className="font-bold text-gray-700">{p.nome}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Button 
                        variant="teal" 
                        className="text-[9px] py-1 px-3 font-black uppercase tracking-widest flex items-center gap-1 ml-auto"
                        onClick={() => handleWhatsApp(p, 'return')}
                      >
                        <MessageSquare size={12} /> Convidar
                      </Button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={2} className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">Base 100% ativa!</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Aniversariantes do Mês 🎂">
          <p className="text-xs text-gray-400 mb-4 font-medium -mt-2">Mantenha o sorriso e o relacionamento em dia</p>
          <div className="space-y-3 min-h-[150px] max-h-[300px] overflow-y-auto pr-1 flex flex-col gap-2 custom-scrollbar">
            {birthdayPatients.length > 0 ? birthdayPatients.map((p: any) => (
              <div 
                key={p.id} 
                className={cn(
                  "flex items-center justify-between p-3.5 rounded-2xl transition-all border group",
                  p.isToday ? "bg-teal-50 border-teal-100 shadow-sm" : "bg-white border-gray-50 hover:border-teal-50"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-9 h-9 patient-avatar text-[10px] ring-2 ring-white shadow-sm font-bold",
                    p.isToday ? "bg-teal-500 text-white animate-pulse" : "bg-teal-100 text-teal-600"
                  )}>
                    {p.initials}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-gray-800 tracking-tight flex items-center gap-2">
                      {p.nome}
                      {p.isToday && <Badge variant="teal" className="text-[8px] px-1 py-0 border-none">HOJE!</Badge>}
                    </div>
                    <div className="text-[10px] font-bold text-gray-400">{new Date(p.birthDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}</div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  className={cn(
                    "border-transparent text-[9px] py-1.5 px-3 font-black uppercase tracking-widest group-hover:bg-white group-hover:shadow-sm transition-all",
                    p.isToday ? "text-teal-600 bg-white shadow-sm border-teal-100" : "text-gray-400 hover:text-teal-600"
                  )}
                  onClick={() => handleWhatsApp(p, 'birthday')}
                >
                  <Gift size={12} className="mr-1.5" />
                  Parabenizar
                </Button>
              </div>
            )) : (
              <div className="h-full flex flex-col items-center justify-center py-10 opacity-30 grayscale">
                <Gift size={40} className="text-gray-300 mb-2" />
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-300">Nenhum aniversariante no mês</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card title="Produção por Profissional" headerAction={<Badge variant="teal">{professionals.length} profissionais</Badge>}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left bg-gray-50/50">
              <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <th className="py-4 px-6">Profissional</th>
                <th className="py-4 px-6 text-center">Atendimentos</th>
                <th className="py-4 px-6 text-center">Produção Bruta</th>
                <th className="py-4 px-6 text-center">Comissão ({professionalProduction[0]?.commission ? 'Total' : 'Saldo'})</th>
                <th className="py-4 px-6 text-right">Saldo Líquido (Clínica)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {professionalProduction.length > 0 ? professionalProduction.map(prof => (
                <tr key={prof.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6 font-bold text-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center text-[10px] font-black">
                         {prof.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="leading-tight">{prof.name}</div>
                        <div className="text-[10px] font-medium text-gray-400">{prof.specialty}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-center font-bold text-gray-500">{prof.count}</td>
                  <td className="py-4 px-6 text-center font-display font-bold text-gray-800">R$ {prof.production.toLocaleString('pt-BR')}</td>
                  <td className="py-4 px-6 text-center">
                    <div className="font-display font-bold text-coral-500">R$ {prof.commission.toLocaleString('pt-BR')}</div>
                    <div className="text-[9px] font-black text-gray-300 uppercase tracking-widest">({prof.commission > 0 ? prof.commission / prof.production * 100 : 0}%)</div>
                  </td>
                  <td className="py-4 px-6 text-right font-display font-black text-teal-600">
                    R$ {(prof.production - prof.commission).toLocaleString('pt-BR')}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">Nenhum profissional com produção registrada</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </motion.div>
  );
}
