import React, { useState } from 'react';
import { Plus, Package, AlertTriangle, RefreshCcw, Trash2, Search, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, Modal, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { StockItem, LabWork } from '../types';

export function Stock() {
  const { stock, addStockItem, updateStockItem, deleteStockItem, labWorks, addLabWork, updateLabWork, deleteLabWork, patients } = useApp();
  const [activeTab, setActiveTab] = useState<'estoque' | 'laboratorio'>('estoque');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [editingLab, setEditingLab] = useState<LabWork | null>(null);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'Material',
    quantity: '',
    minQuantity: '',
    unit: 'un'
  });

  const [labFormData, setLabFormData] = useState({
    patientId: '',
    description: '',
    labName: '',
    sentDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    cost: '',
    status: 'Pendente' as LabWork['status']
  });

  const lowStockItems = stock.filter(item => item.quantity <= item.minQuantity);
  
  const filteredStock = stock.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.category.toLowerCase().includes(search.toLowerCase())
  );

  const filteredLabWorks = labWorks.filter(lab => 
    lab.patientName.toLowerCase().includes(search.toLowerCase()) || 
    lab.description.toLowerCase().includes(search.toLowerCase()) ||
    lab.labName.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.quantity) return;

    const data = {
      name: formData.name,
      category: formData.category,
      quantity: Number(formData.quantity),
      minQuantity: Number(formData.minQuantity) || 0,
      unit: formData.unit,
      lastRestock: new Date().toLocaleDateString('pt-BR')
    };

    if (editingItem) {
      updateStockItem(editingItem.id, data);
    } else {
      addStockItem(data);
    }

    handleCloseModal();
  };

  const handleLabSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find(p => p.id === Number(labFormData.patientId));
    if (!patient) return;

    const data = {
      patientId: patient.id,
      patientName: patient.nome,
      description: labFormData.description,
      labName: labFormData.labName,
      sentDate: labFormData.sentDate,
      dueDate: labFormData.dueDate,
      cost: Number(labFormData.cost) || 0,
      status: labFormData.status
    };

    if (editingLab) {
      updateLabWork(editingLab.id, data);
    } else {
      addLabWork(data);
    }

    handleCloseLabModal();
  };

  const handleEdit = (item: StockItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      quantity: item.quantity.toString(),
      minQuantity: item.minQuantity.toString(),
      unit: item.unit
    });
    setIsModalOpen(true);
  };

  const handleEditLab = (lab: LabWork) => {
    setEditingLab(lab);
    setLabFormData({
      patientId: lab.patientId.toString(),
      description: lab.description,
      labName: lab.labName,
      sentDate: lab.sentDate,
      dueDate: lab.dueDate,
      cost: lab.cost.toString(),
      status: lab.status
    });
    setIsLabModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Material',
      quantity: '',
      minQuantity: '',
      unit: 'un'
    });
  };

  const handleCloseLabModal = () => {
    setIsLabModalOpen(false);
    setEditingLab(null);
    setLabFormData({
      patientId: '',
      description: '',
      labName: '',
      sentDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      cost: '',
      status: 'Pendente'
    });
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Deseja excluir este item do estoque?')) {
      deleteStockItem(id);
    }
  };

  const handleDeleteLab = (id: number) => {
    if (window.confirm('Deseja excluir este registro de laboratório?')) {
      deleteLabWork(id);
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
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Logística e Materiais</h1>
          <p className="text-gray-400 text-sm mt-1">Controle de estoque e trabalhos de laboratório</p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'estoque' ? (
            <Button variant="teal" onClick={() => setIsModalOpen(true)}>
              <Plus size={16} /> Adicionar Material
            </Button>
          ) : (
            <Button variant="teal" onClick={() => setIsLabModalOpen(true)}>
              <Plus size={16} /> Novo Trabalho Lab
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-gray-100 w-fit">
        <button 
          onClick={() => setActiveTab('estoque')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
            activeTab === 'estoque' ? "bg-teal-50 text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Estoque de Materiais
        </button>
        <button 
          onClick={() => setActiveTab('laboratorio')}
          className={cn(
            "px-6 py-2.5 rounded-xl text-sm font-bold transition-all",
            activeTab === 'laboratorio' ? "bg-teal-50 text-teal-600 shadow-sm" : "text-gray-400 hover:text-gray-600"
          )}
        >
          Trabalhos de Protético
        </button>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder={activeTab === 'estoque' ? "Pesquisar material..." : "Pesquisar por paciente ou laboratório..."}
          className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-teal-400 focus:shadow-lg focus:shadow-teal-500/5 transition-all text-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {activeTab === 'estoque' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-l-4 border-l-blue-400">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Itens totais</div>
              <div className="font-display text-2xl font-extrabold text-gray-800">{stock.length}</div>
            </Card>
            <Card className="border-l-4 border-l-red-400 bg-red-50/20">
              <div className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-1">Reposição Urgente</div>
              <div className="font-display text-2xl font-extrabold text-red-600">{lowStockItems.length}</div>
            </Card>
            <Card className="border-l-4 border-l-teal-400">
              <div className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Última Atualização</div>
              <div className="font-display font-black text-teal-700 text-lg">Hoje</div>
            </Card>
          </div>

          <Card title="Inventário Disponível">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 font-bold uppercase text-[9px] tracking-widest border-b border-gray-50">
                    <th className="py-4 px-6">Material</th>
                    <th className="py-4 px-6 hidden sm:table-cell">Categoria</th>
                    <th className="py-4 px-6 text-center">Quantidade</th>
                    <th className="py-4 px-6 text-center hidden sm:table-cell">Est. Mínimo</th>
                    <th className="py-4 px-6 text-center hidden md:table-cell">Últ. Reposição</th>
                    <th className="py-4 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredStock.length > 0 ? filteredStock.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="py-4 px-6 font-bold text-gray-800">
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                            item.quantity <= item.minQuantity ? "bg-red-100 text-red-600" : "bg-teal-50 text-teal-600"
                          )}>
                            <Package size={16} />
                          </div>
                          <div className="flex flex-col">
                            <span className="truncate w-24 sm:w-auto">{item.name}</span>
                            <span className="text-[9px] font-bold text-gray-400 sm:hidden uppercase">{item.category}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 hidden sm:table-cell">
                        <Badge variant="gray" className="bg-gray-100 text-gray-500 border-none">{item.category}</Badge>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className={cn(
                          "font-display font-black text-lg",
                          item.quantity <= item.minQuantity ? "text-red-500" : "text-teal-700"
                        )}>
                          {item.quantity} <span className="text-[10px] font-bold text-gray-400 uppercase">{item.unit}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center font-bold text-gray-400 italic hidden sm:table-cell">
                        {item.minQuantity} {item.unit}
                      </td>
                      <td className="py-4 px-6 text-center text-xs text-gray-400 font-medium hidden md:table-cell">
                        {item.lastRestock}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            className="p-2 hover:bg-blue-50 rounded-lg text-blue-500 transition-all"
                            onClick={() => handleEdit(item)}
                          >
                            <Edit3 size={18} />
                          </button>
                          <button 
                            className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-all"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={6} className="py-20 text-center">
                        <div className="flex flex-col items-center justify-center opacity-30 grayscale">
                          <Package size={40} className="text-gray-300 mb-2" />
                          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nenhum item em estoque</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {lowStockItems.length > 0 && (
            <Card className="bg-red-50 border-red-100 p-6 rounded-[32px] border">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white rounded-2xl shadow-sm text-red-500">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-red-800">Alerta de Reposição!</h3>
                  <p className="text-sm text-red-700/70 mb-4 leading-relaxed">
                    Existem {lowStockItems.length} materiais com estoque abaixo do mínimo de segurança. Recomendamos a reposição imediata para evitar interrupções nos atendimentos.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {lowStockItems.map(item => (
                      <Badge key={item.id} variant="red" className="bg-white/50 text-red-700 border-red-200">
                        {item.name}: {item.quantity} {item.unit} restantante(s)
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-amber-400">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Em Produção</div>
              <div className="font-display text-2xl font-extrabold text-amber-600">
                {labWorks.filter(l => l.status === 'Em Produção' || l.status === 'Pendente').length}
              </div>
            </Card>
            <Card className="border-l-4 border-l-green-400">
              <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Recebidos (Aguard. Paciente)</div>
              <div className="font-display text-2xl font-extrabold text-green-600">
                {labWorks.filter(l => l.status === 'Recebido').length}
              </div>
            </Card>
            <Card className="border-l-4 border-l-red-400 bg-red-50/20">
              <div className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">Atrasados / Pendentes</div>
              <div className="font-display text-2xl font-extrabold text-red-600">
                {labWorks.filter(l => l.status === 'Atrasado').length}
              </div>
            </Card>
            <Card className="border-l-4 border-l-teal-400">
              <div className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Investimento Lab</div>
              <div className="font-display text-2xl font-extrabold text-teal-700">
                R$ {labWorks.reduce((acc, l) => acc + l.cost, 0).toLocaleString('pt-BR')}
              </div>
            </Card>
          </div>

          <Card title="Rastreio de Trabalhos">
            <div className="space-y-2">
              {filteredLabWorks.length > 0 ? filteredLabWorks.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => handleEditLab(item)}
                  className="flex items-center justify-between p-4 rounded-2xl bg-gray-50/50 hover:bg-white hover:shadow-lg hover:shadow-teal-500/5 border border-transparent hover:border-teal-100 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-sm",
                      item.status === 'Recebido' ? "bg-green-500" :
                      item.status === 'Atrasado' ? "bg-red-500" :
                      item.status === 'Em Produção' ? "bg-amber-500" : "bg-gray-400"
                    )}>
                      <RefreshCcw size={20} className={cn(item.status === 'Em Produção' && "animate-spin-slow")} />
                    </div>
                    <div>
                      <div className="font-bold text-gray-800 tracking-tight">{item.patientName}</div>
                      <div className="text-xs text-gray-400 flex items-center gap-2">
                        <span className="font-bold text-teal-600">{item.description}</span>
                        <span>•</span>
                        <span>Lab: {item.labName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="hidden md:block text-right">
                      <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Previsão</div>
                      <div className="text-xs font-bold text-gray-700">{item.dueDate || 'Não definida'}</div>
                    </div>
                    <Badge variant={
                      item.status === 'Recebido' ? 'teal' : 
                      item.status === 'Atrasado' ? 'red' : 
                      item.status === 'Em Produção' ? 'yellow' : 'gray'
                    }>
                      {item.status}
                    </Badge>
                  </div>
                </div>
              )) : (
                <div className="py-20 text-center flex flex-col items-center justify-center opacity-30 grayscale gap-2">
                  <RefreshCcw size={40} className="text-gray-300" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nenhum trabalho em andamento</p>
                </div>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Material Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingItem ? "Editar Material" : "Cadastrar Novo Material"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Nome do Material *"
            required
            placeholder="Ex: Resina Composta Z350"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          <Select 
            label="Categoria"
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            options={[
              { value: 'Material', label: 'Material Clínico' },
              { value: 'Descartável', label: 'Descartável' },
              { value: 'Instrumental', label: 'Instrumental' },
              { value: 'Estética', label: 'Estética' },
              { value: 'Procedimento', label: 'Procedimento' },
              { value: 'Outros', label: 'Outros' }
            ]}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Quantidade *"
              type="number"
              required
              value={formData.quantity}
              onChange={(e) => setFormData({...formData, quantity: e.target.value})}
            />
            <Input 
              label="Qtd Mínima"
              type="number"
              value={formData.minQuantity}
              onChange={(e) => setFormData({...formData, minQuantity: e.target.value})}
            />
          </div>
          <Select 
            label="Unidade"
            value={formData.unit}
            onChange={(e) => setFormData({...formData, unit: e.target.value})}
            options={[
              { value: 'un', label: 'Unidade' },
              { value: 'cx', label: 'Caixa' },
              { value: 'ml', label: 'Mililitro' },
              { value: 'g', label: 'Grama' }
            ]}
          />
          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              {editingItem ? "Salvar Alterações" : "Adicionar ao Estoque"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lab Work Modal */}
      <Modal 
        isOpen={isLabModalOpen} 
        onClose={handleCloseLabModal} 
        title={editingLab ? "Editar Trabalho Laboratório" : "Novo Trabalho para Laboratório"}
      >
        <form onSubmit={handleLabSubmit} className="space-y-4">
          <Select 
            label="Paciente *"
            required
            value={labFormData.patientId}
            onChange={(e) => setLabFormData({...labFormData, patientId: e.target.value})}
            options={[
              { value: '', label: 'Selecione um paciente...' },
              ...patients.map(p => ({ value: p.id.toString(), label: p.nome }))
            ]}
          />
          <Input 
            label="Trabalho / Descrição *"
            required
            placeholder="Ex: Coroa Cerâmica Dente 21"
            value={labFormData.description}
            onChange={(e) => setLabFormData({...labFormData, description: e.target.value})}
          />
          <Input 
            label="Nome do Laboratório *"
            required
            placeholder="Ex: Oral Design Lab"
            value={labFormData.labName}
            onChange={(e) => setLabFormData({...labFormData, labName: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Data de Envio"
              type="date"
              value={labFormData.sentDate}
              onChange={(e) => setLabFormData({...labFormData, sentDate: e.target.value})}
            />
            <Input 
              label="Previsão de Retorno"
              type="date"
              value={labFormData.dueDate}
              onChange={(e) => setLabFormData({...labFormData, dueDate: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Custo Lab (R$)"
              type="number"
              placeholder="0.00"
              value={labFormData.cost}
              onChange={(e) => setLabFormData({...labFormData, cost: e.target.value})}
            />
            <Select 
              label="Status"
              value={labFormData.status}
              onChange={(e) => setLabFormData({...labFormData, status: e.target.value as any})}
              options={[
                { value: 'Pendente', label: 'Pendente' },
                { value: 'Em Produção', label: 'Em Produção' },
                { value: 'Recebido', label: 'Recebido / OK' },
                { value: 'Entregue', label: 'Entregue ao Paciente' },
                { value: 'Atrasado', label: 'Atrasado' }
              ]}
            />
          </div>
          <div className="flex gap-3 pt-6 border-t border-gray-50">
            {editingLab && (
              <Button type="button" variant="outline" className="text-red-500 border-red-100 hover:bg-red-50" onClick={() => handleDeleteLab(editingLab.id)}>
                <Trash2 size={16} />
              </Button>
            )}
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={handleCloseLabModal}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              {editingLab ? "Salvar Alterações" : "Registrar Trabalho"}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
