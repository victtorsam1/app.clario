import React, { useState } from 'react';
import { FileText, Plus, Search, Printer, Trash2, User, Calendar, FileType } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, Modal, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { DocumentTemplate, GeneratedDocument } from '../types';

const DEFAULT_TEMPLATES: DocumentTemplate[] = [
  {
    id: 't1',
    title: 'Receituário Comum',
    type: 'receituario',
    content: 'Pelo presente receituário, prescrevo ao(à) paciente {{PACIENTE}}, para fins de tratamento odontológico:\n\n1. [MEDICAMENTO] ----------- [DOSE]\n   Tomar de [X] em [X] horas por [Y] dias.\n\n2. [MEDICAMENTO] ----------- [DOSE]\n   Tomar de [X] em [X] horas por [Y] dias.\n\nOrientações: [ORIENTACOES]\n\nData: {{DATA}}'
  },
  {
    id: 't2',
    title: 'Atestado Odontológico',
    type: 'atestado',
    content: 'Atesto, para os devidos fins, que o(a) Sr(a). {{PACIENTE}} esteve sob cuidados odontológicos nesta data, no período das {{INICIO}} às {{FIM}}, necessitando de {{DIAS}} dia(s) de repouso para recuperação.\n\nDiagnóstico (CID opcional): {{CID}}\n\nData: {{DATA}}'
  },
  {
    id: 't3',
    title: 'Orientação Pós-Operatória',
    type: 'orientacao',
    content: 'Prezado(a) {{PACIENTE}},\n\nApós o procedimento realizado hoje, siga estas orientações para uma boa recuperação:\n\n1. Repouso absoluto nas primeiras 24 horas.\n2. Alimentação gelada e líquida/pastosa.\n3. Não fazer bochechos ou sucção.\n4. Higienização cuidadosa conforme orientado.\n5. Tomar a medicação prescrita nos horários corretos.\n\nEm caso de sangramento excessivo ou dor aguda, entre em contato: {{CONTATO}}'
  },
  {
    id: 't4',
    title: 'Orçamento de Tratamento',
    type: 'orcamento',
    content: 'PLANO DE TRATAMENTO - ORÇAMENTO\n\nPaciente: {{PACIENTE}}\nData: {{DATA}}\n\nDescrição dos Serviços:\n------------------------------------------\n1. [PROCEDIMENTO 1] - R$ [VALOR]\n2. [PROCEDIMENTO 2] - R$ [VALOR]\n\nValor Total: R$ {{TOTAL}}\n\nCondições de Pagamento: [CONDIÇÕES]\nValidade do Orçamento: 15 dias\n\nAssinatura do Responsável: ________________________'
  }
];

export function Documents() {
  const { patients, addDocument, documents, deleteDocument, userProfile, addBudget } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<GeneratedDocument | null>(null);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    patientId: '',
    templateId: 't1',
    content: ''
  });

  const filteredDocs = documents.filter(doc => 
    doc.patientName.toLowerCase().includes(search.toLowerCase()) || 
    doc.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectTemplate = (templateId: string) => {
    const template = DEFAULT_TEMPLATES.find(t => t.id === templateId);
    const patientName = patients.find(p => p.id === Number(formData.patientId))?.nome || '...';
    const date = new Date().toLocaleDateString('pt-BR');
    
    if (template) {
      let content = template.content
        .replace('{{PACIENTE}}', patientName)
        .replace('{{DATA}}', date);
      
      setFormData({ ...formData, templateId, content });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(formData.patientId));
    const template = DEFAULT_TEMPLATES.find(t => t.id === formData.templateId);
    
    if (!patient || !template) return;

    addDocument({
      patientId: patient.id,
      patientName: patient.nome,
      templateId: template.id,
      title: template.title,
      date: new Date().toLocaleDateString('pt-BR'),
      content: formData.content
    });

    // If it's an budget, add it to leads tracking
    if (template.type === 'orcamento') {
      addBudget({
        patientId: patient.id,
        patientName: patient.nome,
        description: template.title,
        totalValue: 0, // Should be extracted or set manually later
        date: new Date().toLocaleDateString('pt-BR'),
        status: 'Aberto',
        items: []
      });
    }

    setIsModalOpen(false);
    setFormData({ patientId: '', templateId: 't1', content: '' });
  };

  const handlePrint = (doc: GeneratedDocument) => {
    // Simulating print
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>${doc.title} - ${doc.patientName}</title>
            <style>
              body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
              .header { text-align: center; border-bottom: 2px solid #1D9E75; padding-bottom: 20px; margin-bottom: 40px; }
              .header h1 { color: #1D9E75; margin: 0; font-size: 24px; }
              .header p { margin: 5px 0; font-size: 14px; color: #666; }
              .content { white-space: pre-wrap; font-size: 16px; min-height: 400px; }
              .footer { margin-top: 80px; text-align: center; }
              .signature { border-top: 1px solid #ccc; width: 250px; margin: 0 auto; padding-top: 10px; }
              @media print { .no-print { display: none; } }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>${userProfile?.clinicName || 'Clínica Odontológica'}</h1>
              <p>Dr(a). ${userProfile?.name || 'Cirurgião Dentista'} - CRO: ${userProfile?.cro || 'N/D'}</p>
              <p>${userProfile?.specialty || ''}</p>
            </div>
            <div class="content">${doc.content}</div>
            <div class="footer">
              <div class="signature">
                <p><strong>Dr(a). ${userProfile?.name || ''}</strong></p>
                <p>CRO: ${userProfile?.cro || ''}</p>
              </div>
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      printWindow.document.close();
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
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Documentos e Receitas</h1>
          <p className="text-gray-400 text-sm mt-1">Gerencie atestados, receitas e orientações</p>
        </div>
        <Button variant="teal" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Emitir Documento
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {DEFAULT_TEMPLATES.map(t => (
          <Card key={t.id} className="hover:border-teal-200 transition-all cursor-pointer group" onClick={() => {
            setFormData({ ...formData, templateId: t.id, content: t.content });
            setIsModalOpen(true);
          }}>
            <div className="p-3 bg-teal-50 rounded-2xl w-fit mb-3 group-hover:bg-teal-100 transition-colors">
              <FileText size={20} className="text-teal-600" />
            </div>
            <div className="text-sm font-bold text-gray-800">{t.title}</div>
            <div className="text-[10px] text-gray-400 font-bold uppercase mt-1">Modelo Pronto</div>
          </Card>
        ))}
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder="Pesquisar por paciente ou título..."
          className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-teal-400 focus:shadow-lg focus:shadow-teal-500/5 transition-all text-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card title="Documentos Emitidos Recentemente">
        <div className="space-y-3">
          {filteredDocs.length > 0 ? filteredDocs.map((doc) => (
            <div key={doc.id} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 border border-transparent hover:border-gray-100 hover:bg-white transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-xl shadow-sm border border-gray-100 flex items-center justify-center text-teal-600">
                  <FileType size={20} />
                </div>
                <div>
                  <div className="font-bold text-gray-800 tracking-tight">{doc.patientName}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-2">
                    <span className="font-bold text-teal-600">{doc.title}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Calendar size={10} /> {doc.date}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  className="p-2 hover:bg-teal-50 rounded-lg text-teal-600 transition-all"
                  onClick={() => handlePrint(doc)}
                  title="Imprimir"
                >
                  <Printer size={18} />
                </button>
                <button 
                  className="p-2 hover:bg-red-50 rounded-lg text-red-400 transition-all"
                  onClick={() => deleteDocument(doc.id)}
                  title="Excluir"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          )) : (
            <div className="py-20 text-center flex flex-col items-center justify-center opacity-30 grayscale gap-2">
              <FileText size={40} className="text-gray-300" />
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nenhum documento emitido</p>
            </div>
          )}
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Novo Documento / Receita"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <Select 
              label="Modelo do Documento"
              value={formData.templateId}
              onChange={(e) => handleSelectTemplate(e.target.value)}
              options={DEFAULT_TEMPLATES.map(t => ({ value: t.id, label: t.title }))}
            />
            <div className="text-[10px] text-gray-400 font-bold uppercase pb-1 leading-none italic">
              * O sistema preenche o nome e data automaticamente.
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Conteúdo do Documento</label>
            <textarea 
              required
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm min-h-[300px] leading-relaxed"
              value={formData.content}
              onChange={(e) => setFormData({...formData, content: e.target.value})}
            />
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              Gerar e Salvar
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
