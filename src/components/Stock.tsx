import React, { useState } from 'react';
import { Plus, Package, AlertTriangle, RefreshCcw, Trash2, Search, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, Modal, cn, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { StockItem } from '../types';

export function Stock() {
  const { stock, addStockItem, updateStockItem, deleteStockItem } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    category: 'Material',
    quantity: '',
    minQuantity: '',
    unit: 'un'
  });

  const lowStockItems = stock.filter(item => item.quantity <= item.minQuantity);
  
  const filteredStock = stock.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase()) || 
    item.category.toLowerCase().includes(search.toLowerCase())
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

  const handleDelete = (id: number) => {
    if (window.confirm('Deseja excluir este item do estoque?')) {
      deleteStockItem(id);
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
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Estoque de Materiais</h1>
          <p className="text-gray-400 text-sm mt-1">Controle de insumos e reposição</p>
        </div>
        <Button variant="teal" onClick={() => setIsModalOpen(true)}>
          <Plus size={16} /> Adicionar Item
        </Button>
      </div>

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

      <div className="relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input 
          type="text" 
          placeholder="Pesquisar material..."
          className="w-full bg-white border border-gray-100 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-teal-400 focus:shadow-lg focus:shadow-teal-500/5 transition-all text-sm font-medium"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingItem ? "Editar Material" : "Cadastrar Novo Material"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-teal-50/50 p-4 rounded-2xl border border-teal-100 mb-2">
            <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest mb-1">Controle de Inventário</p>
            <p className="text-xs text-gray-500 leading-relaxed">Mantenha seu estoque atualizado para evitar falta de insumos durante os procedimentos.</p>
          </div>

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
              { value: 'Escritório', label: 'Escritório / Limpeza' },
              { value: 'Outros', label: 'Outros' }
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-4">
              <Input 
                label="Quantidade Atual *"
                type="number"
                required
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
              />
              <Input 
                label="Qtd. Mínima (Alerta)"
                type="number"
                placeholder="Ex: 5"
                value={formData.minQuantity}
                onChange={(e) => setFormData({...formData, minQuantity: e.target.value})}
              />
            </div>
            <Select 
              label="Unidade de Medida"
              value={formData.unit}
              onChange={(e) => setFormData({...formData, unit: e.target.value})}
              options={[
                { value: 'un', label: 'Unidades (un)' },
                { value: 'cx', label: 'Caixas (cx)' },
                { value: 'ml', label: 'Mililitros (ml)' },
                { value: 'g', label: 'Gramas (g)' },
                { value: 'tub', label: 'Tubetes (tub)' }
              ]}
            />
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100 font-bold">
              {editingItem ? "Salvar Alterações" : "Adicionar ao Estoque"}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
