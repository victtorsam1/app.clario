import React, { useState, useMemo } from 'react';
import { Plus, Search, Eye, Trash2, ClipboardList, Activity, Check, Image as ImageIcon, Camera, Download, Trash, Trash2 as TrashIcon } from 'lucide-react';
import { motion } from 'motion/react';
import Fuse from 'fuse.js';
import { Button, Badge, Card, Modal, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { Patient } from '../types';
import { Odontogram } from './Odontogram';
import { analyzePatientCase } from '../services/geminiService';

export function Patients() {
  const { patients, addPatient, deletePatient, updatePatientHistory, updateToothStatus, updateAnamnese, addPatientMedia, deletePatientMedia } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | 'Ativo' | 'Inativo' | 'Inadimplente'>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'history' | 'odontogram' | 'anamnese' | 'gallery'>('history');
  
  // AI State
  const [aiAnalysis, setAiAnalysis] = useState<{ summary: string, priorities: string[], patientSpeech: string } | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const selectedPatient = useMemo(() => 
    patients.find(p => p.id === selectedPatientId) || null
  , [patients, selectedPatientId]);

  const handleAiAnalysis = async () => {
    if (!selectedPatient) return;
    setIsAiLoading(true);
    try {
      const result = await analyzePatientCase(selectedPatient);
      setAiAnalysis(result);
    } catch (err) {
      alert("Houve um problema ao conectar com o Odonto-AI. Verifique sua conexão.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Form State
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    tel: '',
    birthDate: '',
    trat: '',
    status: 'Ativo' as const
  });

  const handleEditPatient = (e: React.MouseEvent, p: Patient) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingPatient(p);
    setFormData({
      nome: p.nome,
      tel: p.tel,
      birthDate: p.birthDate || '',
      trat: p.trat,
      status: p.status
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingPatient(null);
    setFormData({ nome: '', tel: '', birthDate: '', trat: '', status: 'Ativo' });
    setPhoneError('');
  };

  const [phoneError, setPhoneError] = useState('');

  const formatBrazilianPhone = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };

  const validatePhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    const isValid = digits.length === 10 || digits.length === 11;
    if (!isValid) {
      setPhoneError('Formato inválido. Use (DD) 9XXXX-XXXX');
      return false;
    }
    setPhoneError('');
    return true;
  };

  // Evolution State
  const [evolutionData, setEvolutionData] = useState({
    professional: '',
    description: ''
  });
  const [isAddingEvolution, setIsAddingEvolution] = useState(false);

  const normalizedPatients = useMemo(() => {
    return patients.map(p => ({
      ...p,
      // Create a search-friendly name without accents
      searchName: p.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    }));
  }, [patients]);

  const fuse = useMemo(() => {
    return new Fuse(normalizedPatients, {
      keys: ['nome', 'searchName', 'tel'],
      threshold: 0.35, // Balanced sensitivity for typos
      distance: 100,
      minMatchCharLength: 1,
      ignoreLocation: true,
      includeMatches: true
    });
  }, [normalizedPatients]);

  const filteredPatients = useMemo(() => {
    let resultItems = normalizedPatients;

    if (search.trim()) {
      const searchLower = search.toLowerCase();
      const normalizedQuery = search.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      
      // We try exact matching first, then fuzzy
      const fuzzyResults = fuse.search(normalizedQuery);
      resultItems = fuzzyResults.map(r => r.item);
    }

    if (filter !== 'All') {
      resultItems = resultItems.filter(p => p.status === filter);
    }

    return resultItems;
  }, [normalizedPatients, search, filter, fuse]);

  const handleAddEvolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !evolutionData.description) return;

    updatePatientHistory(selectedPatientId, {
      date: new Date().toLocaleDateString('pt-BR'),
      description: evolutionData.description,
      professional: evolutionData.professional || 'Cirurgião Dentista'
    });
    
    setIsAddingEvolution(false);
    setEvolutionData({ professional: '', description: '' });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nome || !formData.tel) return;
    if (!validatePhone(formData.tel)) return;

    if (editingPatient) {
      useApp().updatePatient(editingPatient.id, {
        nome: formData.nome,
        tel: formData.tel,
        birthDate: formData.birthDate,
        trat: formData.trat,
        status: formData.status
      });
    } else {
      addPatient({
        nome: formData.nome,
        tel: formData.tel,
        birthDate: formData.birthDate,
        trat: formData.trat || 'Consulta',
        status: formData.status,
        ultima: 'Hoje',
        history: []
      });
    }

    handleCloseModal();
  };

  const handleViewPatient = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setActiveTab('history');
    setIsViewModalOpen(true);
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm('Deseja realmente excluir este paciente? Esta ação apagará também todos os agendamentos dele.')) {
      deletePatient(Number(id));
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
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Pacientes</h1>
          <p className="text-gray-400 text-sm mt-1">{patients.length} pacientes cadastrados</p>
        </div>
        <Button variant="teal" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Novo paciente
        </Button>
      </div>

      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-[300px]">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Buscar paciente por nome ou telefone..." 
            className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-50 transition-all font-medium text-sm text-gray-700"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select 
          className="bg-white border border-gray-200 rounded-xl py-3 px-4 outline-none text-gray-600 font-bold text-sm focus:border-teal-400 transition-all cursor-pointer"
          value={filter}
          onChange={(e) => setFilter(e.target.value as any)}
        >
          <option value="All">Todos os status</option>
          <option value="Ativo">Ativos</option>
          <option value="Inativo">Inativos</option>
          <option value="Inadimplente">Inadimplentes</option>
        </select>
      </div>

      <Card className="p-0 overflow-hidden shadow-sm hover:shadow-md transition-shadow border-gray-100">
        <div className="overflow-x-auto overflow-y-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left border-b border-gray-200">
              <tr className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                <th className="py-5 px-6">Paciente</th>
                <th className="py-5 px-6 hidden sm:table-cell">Telefone</th>
                <th className="py-5 px-6 hidden md:table-cell">Última consulta</th>
                <th className="py-5 px-6 hidden lg:table-cell">Tratamento</th>
                <th className="py-5 px-6">Status</th>
                <th className="py-5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPatients.length > 0 ? filteredPatients.map((p) => {
                const initials = p.nome.split(' ').slice(0,2).map(n=>n[0]).join('');
                const colors = ['bg-teal-400', 'bg-blue-400', 'bg-coral-400', 'bg-purple-400', 'bg-amber-500'];
                const color = colors[p.id % colors.length];
                
                return (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-all group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className={cn("w-10 h-10 patient-avatar text-xs shadow-sm ring-2 ring-white shrink-0", color)}>{initials}</div>
                        <div className="flex flex-col">
                          <span className="font-bold text-gray-800 tracking-tight">{p.nome}</span>
                          <span className="text-[10px] text-gray-400 sm:hidden">{p.tel}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-gray-500 font-medium hidden sm:table-cell">{p.tel}</td>
                    <td className="py-4 px-6 text-gray-400 text-xs hidden md:table-cell">{p.ultima}</td>
                    <td className="py-4 px-6 hidden lg:table-cell">
                      <Badge variant="teal">{p.trat}</Badge>
                    </td>
                    <td className="py-4 px-6">
                      <Badge variant={p.status === 'Ativo' ? 'green' : p.status === 'Inativo' ? 'gray' : 'red'} className="scale-75 sm:scale-100">
                        {p.status}
                      </Badge>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex gap-1 sm:gap-2 justify-end">
                        <button 
                          onClick={() => handleViewPatient(p)}
                          className="p-2 hover:bg-teal-50 rounded-xl text-gray-400 hover:text-teal-600 transition-all"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          onClick={(e) => handleEditPatient(e, p)}
                          className="p-2 hover:bg-blue-50 rounded-xl text-gray-400 hover:text-blue-600 transition-all hidden sm:block"
                        >
                          <svg size={16} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={6} className="py-20 text-center text-gray-400 font-medium">
                    Nenhum paciente encontrado com esses critérios.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingPatient ? "Editar Paciente" : "Novo Paciente"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Nome Completo *</label>
              <input 
                required
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                placeholder="Ex: Ana Martins"
                value={formData.nome}
                onChange={(e) => setFormData({...formData, nome: e.target.value})}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">WhatsApp *</label>
              <input 
                required
                className={cn(
                  "w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm",
                  phoneError && "border-red-300 focus:border-red-400"
                )}
                placeholder="(31) 99999-9999"
                value={formData.tel}
                onChange={(e) => setFormData({...formData, tel: formatBrazilianPhone(e.target.value)})}
                onBlur={(e) => validatePhone(e.target.value)}
              />
              {phoneError && <p className="text-[10px] text-red-500 font-bold ml-1">{phoneError}</p>}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Data de Nascimento</label>
              <input 
                type="date"
                className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                value={formData.birthDate}
                onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Tratamento</label>
            <input 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
              placeholder="Ex: Limpeza, Canal..."
              value={formData.trat}
              onChange={(e) => setFormData({...formData, trat: e.target.value})}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Status</label>
            <select 
              className="w-full bg-gray-50 border border-gray-100 rounded-xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-bold text-sm"
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value as any})}
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
              <option value="Inadimplente">Inadimplente</option>
            </select>
          </div>
          <div className="flex gap-3 pt-6">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-3" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-3 shadow-lg shadow-teal-100">Salvar Paciente</Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={selectedPatient ? `Prontuário: ${selectedPatient.nome}` : "Ficha do Paciente"}
      >
        {selectedPatient && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex gap-4">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">WhatsApp</p>
                  <p className="text-sm font-bold text-gray-800">{selectedPatient.tel}</p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
                  <Badge variant={selectedPatient.status === 'Ativo' ? 'green' : (selectedPatient.status === 'Inativo' ? 'gray' : 'red')}>
                    {selectedPatient.status}
                  </Badge>
                </div>
              </div>
              
              <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100 overflow-x-auto scrollbar-hide shrink-0">
                <button 
                  onClick={() => setActiveTab('history')}
                  className={cn(
                    "flex flex-1 md:flex-none items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all whitespace-nowrap",
                    activeTab === 'history' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  <ClipboardList size={14} /> HISTÓRICO
                </button>
                <button 
                  onClick={() => setActiveTab('odontogram')}
                  className={cn(
                    "flex flex-1 md:flex-none items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all whitespace-nowrap",
                    activeTab === 'odontogram' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  <Activity size={14} /> MAPA DENTAL
                </button>
                <button 
                  onClick={() => setActiveTab('anamnese')}
                  className={cn(
                    "flex flex-1 md:flex-none items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all whitespace-nowrap",
                    activeTab === 'anamnese' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  <Activity size={14} className="rotate-90" /> ANAMNESE
                </button>
                <button 
                  onClick={() => setActiveTab('gallery')}
                  className={cn(
                    "flex flex-1 md:flex-none items-center justify-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all whitespace-nowrap",
                    activeTab === 'gallery' ? "bg-white text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
                  )}
                >
                  <ImageIcon size={14} /> GALERIA
                </button>
              </div>
            </div>

            {activeTab === 'history' ? (
              <div className="space-y-6 text-left">
                <div className="flex flex-col sm:flex-row justify-between items-center bg-teal-50/30 p-4 rounded-2xl border border-teal-100/50 gap-4">
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <Plus size={18} className="text-teal-600 rotate-45" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">Odonto-AI Assistant</p>
                      <p className="text-xs text-gray-500">Análise inteligente do caso clínico</p>
                    </div>
                  </div>
                  <Button 
                    variant="teal" 
                    className="w-full sm:w-auto py-2 px-4 text-[10px] font-black uppercase tracking-widest shadow-teal-100 shadow-lg border-none"
                    onClick={handleAiAnalysis}
                    disabled={isAiLoading}
                  >
                    {isAiLoading ? "Analisando..." : "Gerar Insights IA"}
                  </Button>
                </div>

                {aiAnalysis && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border-2 border-teal-500/20 rounded-[32px] overflow-hidden shadow-xl shadow-teal-500/5"
                  >
                    <div className="bg-teal-500 p-3 px-6 flex items-center justify-between">
                      <span className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Plus size={12} className="rotate-45" /> Análise Finalizada
                      </span>
                      <button onClick={() => setAiAnalysis(null)} className="text-white/60 hover:text-white transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="p-6 space-y-4">
                      <div>
                        <p className="text-[10px] font-black text-teal-600 uppercase mb-1 tracking-widest">Resumo Clínico</p>
                        <p className="text-sm text-gray-700 font-medium leading-relaxed">{aiAnalysis.summary}</p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-[10px] font-black text-amber-600 uppercase mb-2 tracking-widest">Prioridades</p>
                          <ul className="space-y-1">
                            {aiAnalysis.priorities.map((p, i) => (
                              <li key={i} className="text-[11px] font-bold text-gray-600 flex items-center gap-2">
                                <span className="w-1 h-1 bg-amber-400 rounded-full" /> {p}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                          <p className="text-[10px] font-black text-blue-600 uppercase mb-1 tracking-widest">Dica p/ explicar ao Paciente</p>
                          <p className="text-[11px] text-gray-500 leading-relaxed italic">"{aiAnalysis.patientSpeech}"</p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-teal-500 rounded-full" /> Evolução de Tratamento
                </h4>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                  {selectedPatient.history && selectedPatient.history.length > 0 ? (
                    selectedPatient.history.map((event) => (
                      <div key={event.id} className="relative pl-6 pb-4 border-l-2 border-gray-100 last:pb-0">
                        <div className="absolute top-0 -left-[9px] w-4 h-4 bg-white border-2 border-teal-500 rounded-full shadow-sm" />
                        <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 group hover:border-teal-100 transition-all">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest">{event.date}</p>
                            <p className="text-[9px] font-bold text-gray-400 italic">por {event.professional}</p>
                          </div>
                          <p className="text-sm text-gray-700 leading-relaxed font-medium">{event.description}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                      <p className="text-sm text-gray-400 font-bold">Nenhum registro clínico encontrado.</p>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 pt-4">
                  <Button className="flex-1 justify-center py-3" variant="ghost" onClick={() => setIsViewModalOpen(false)}>Fechar</Button>
                  <Button className="flex-1 justify-center py-3 shadow-lg shadow-teal-100" variant="teal" onClick={() => setIsAddingEvolution(true)}>Adicionar Evolução</Button>
                </div>

                {isAddingEvolution && (
                  <motion.form 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleAddEvolution} 
                    className="pt-6 space-y-4 bg-teal-50/50 p-6 rounded-[32px] border border-teal-100 text-left"
                  >
                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-2">Exame Clínico de Hoje</p>
                    <div className="space-y-4">
                      <Input 
                        placeholder="Nome do Profissional..."
                        value={evolutionData.professional}
                        onChange={(e) => setEvolutionData({...evolutionData, professional: e.target.value})}
                      />
                      <textarea 
                        className="w-full bg-white border border-teal-100 rounded-2xl py-3.5 px-5 outline-none focus:border-teal-400 focus:ring-4 focus:ring-teal-50/50 transition-all font-medium text-sm text-gray-700 placeholder:text-gray-300 min-h-[100px]"
                        placeholder="Quais foram as observações clínicas?"
                        required
                        value={evolutionData.description}
                        onChange={(e) => setEvolutionData({...evolutionData, description: e.target.value})}
                      />
                    </div>
                    <div className="flex gap-3">
                      <Button type="button" variant="ghost" className="flex-1 text-xs" onClick={() => setIsAddingEvolution(false)}>Cancelar</Button>
                      <Button type="submit" variant="teal" className="flex-1 text-xs">Salvar Registro</Button>
                    </div>
                  </motion.form>
                )}
              </div>
            ) : activeTab === 'odontogram' ? (
              <div className="space-y-4 text-left">
                <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full" /> Status de Cada Dente
                </h4>
                <div className="overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                  <Odontogram 
                    patientId={selectedPatient.id} 
                    data={selectedPatient.odontogram || []} 
                    onUpdate={(tooth) => updateToothStatus(selectedPatient.id, tooth)}
                  />
                </div>
                <div className="pt-4">
                  <Button className="w-full justify-center py-3" variant="ghost" onClick={() => setIsViewModalOpen(false)}>Fechar Mapa Dental</Button>
                </div>
              </div>
            ) : activeTab === 'anamnese' ? (
              <div className="space-y-6 text-left">
                <div className="bg-gray-50 p-6 rounded-[32px] border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-2 bg-teal-500 rounded-full" /> Pesquisa de Saúde
                    </h4>
                    <p className="text-[10px] font-bold text-gray-400 italic">Última atualização: {selectedPatient.anamnese?.updatedAt || 'Nunca'}</p>
                  </div>

                  <form 
                    className="space-y-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formData = new FormData(e.currentTarget);
                      const anamneseData = {
                        medications: formData.get('medications') as string,
                        allergies: formData.get('allergies') as string,
                        surgeries: formData.get('surgeries') as string,
                        heartCondition: formData.get('heartCondition') === 'on',
                        diabetes: formData.get('diabetes') === 'on',
                        hypertension: formData.get('hypertension') === 'on',
                        smoker: formData.get('smoker') === 'on',
                        observations: formData.get('observations') as string,
                        updatedAt: new Date().toLocaleDateString('pt-BR')
                      };
                      updateAnamnese(selectedPatient.id, anamneseData as any);
                    }}
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <Input label="Medicamentos em uso" name="medications" defaultValue={selectedPatient.anamnese?.medications} placeholder="Nenhum" />
                        <Input label="Alergias conhecidas" name="allergies" defaultValue={selectedPatient.anamnese?.allergies} placeholder="Nenhuma" />
                        <Input label="Cirurgias recentes" name="surgeries" defaultValue={selectedPatient.anamnese?.surgeries} placeholder="Nenhuma" />
                      </div>
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Condições Médicas</p>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { id: 'heartCondition', label: 'Cardiopatia' },
                            { id: 'diabetes', label: 'Diabetes' },
                            { id: 'hypertension', label: 'Hipertensão' },
                            { id: 'smoker', label: 'Fumante' }
                          ].map(cond => (
                            <label key={cond.id} className="flex items-center gap-3 cursor-pointer group">
                              <div className="relative">
                                <input 
                                  type="checkbox" 
                                  name={cond.id}
                                  defaultChecked={!!(selectedPatient.anamnese as any)?.[cond.id]}
                                  className="peer sr-only" 
                                />
                                <div className="w-5 h-5 bg-gray-100 rounded border border-gray-200 peer-checked:bg-teal-500 peer-checked:border-teal-500 transition-all flex items-center justify-center">
                                  <Check size={12} className="text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
                                </div>
                              </div>
                              <span className="text-[10px] font-black text-gray-500 group-hover:text-teal-600 transition-colors uppercase tracking-widest">{cond.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mt-4">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Observações Relevantes</label>
                      <textarea 
                        name="observations"
                        defaultValue={selectedPatient.anamnese?.observations}
                        className="w-full bg-white border border-gray-100 rounded-2xl py-3 px-4 outline-none focus:border-teal-400 transition-all font-medium text-sm min-h-[100px]"
                        placeholder="Adicione detalhes importantes sobre a saúde do paciente..."
                      />
                    </div>

                    <div className="flex gap-3 pt-6">
                      <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsViewModalOpen(false)}>Sair</Button>
                      <Button type="submit" variant="teal" className="flex-1 shadow-lg shadow-teal-100">Atualizar Anamnese</Button>
                    </div>
                  </form>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-left">
                <div className="flex justify-between items-center bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white rounded-lg shadow-sm">
                      <ImageIcon size={18} className="text-teal-600" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Galeria de Mídia</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-0.5">Exames e Fotos Clínicas</p>
                    </div>
                  </div>
                  <label className="bg-teal-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-teal-700 transition-colors shadow-lg shadow-teal-100">
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // Simulação de upload
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            addPatientMedia(selectedPatient.id, {
                              url: event.target?.result as string,
                              type: 'photo',
                              date: new Date().toLocaleDateString('pt-BR'),
                              label: 'Nova captura'
                            });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <div className="flex items-center gap-2">
                       <Camera size={14} /> ADICIONAR
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {selectedPatient.media && selectedPatient.media.length > 0 ? (
                    selectedPatient.media.map((item) => (
                      <div key={item.id} className="group relative rounded-2xl overflow-hidden border border-gray-100 aspect-square bg-gray-100">
                        <img src={item.url} alt={item.label} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                          <p className="text-[10px] font-black text-white uppercase tracking-widest">{item.date}</p>
                          <div className="flex gap-2">
                            <button className="p-2 bg-white/20 rounded-lg text-white hover:bg-white/40 transition-colors">
                              <Download size={14} />
                            </button>
                            <button onClick={() => deletePatientMedia(selectedPatient.id, item.id)} className="p-2 bg-red-500/20 rounded-lg text-red-100 hover:bg-red-500/40 transition-colors">
                              <Trash size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-300 border-2 border-dashed border-gray-100 rounded-[32px]">
                      <ImageIcon size={32} className="mb-2 opacity-20" />
                      <p className="text-xs font-bold uppercase tracking-widest">Nenhuma imagem enviada</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </motion.div>
  );
}
