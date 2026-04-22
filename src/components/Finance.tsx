import React, { useState } from 'react';
import { Plus, DollarSign, TrendingDown, TrendingUp, AlertCircle, Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { Button, Badge, Card, cn, Modal, Input, Select } from './UI';
import { useApp } from '../context/AppContext';
import { Transaction } from '../types';

export function Finance() {
  const { transactions, addTransaction, installments, updateTransaction } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    type: 'income' as 'income' | 'expense' | 'pending',
    category: 'Procedimento'
  });

  const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
  const pendingTransactions = transactions.filter(t => t.type === 'pending').reduce((acc, t) => acc + t.amount, 0);
  
  // Future installments to receive
  const futureInstallments = installments
    .filter(i => i.status !== 'Quitado')
    .reduce((acc, i) => acc + (i.totalValue - (i.paidParcels * (i.totalValue / i.parcelsCount))), 0);

  const pending = pendingTransactions + futureInstallments;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) return;

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        name: formData.name,
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        category: formData.category
      });
    } else {
      addTransaction({
        name: formData.name,
        amount: Number(formData.amount),
        date: formData.date,
        type: formData.type,
        category: formData.category
      });
    }

    handleCloseModal();
  };

  const handleEdit = (t: Transaction) => {
    setEditingTransaction(t);
    setFormData({
      name: t.name,
      amount: t.amount.toString(),
      date: t.date,
      type: t.type,
      category: t.category
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
    setFormData({
      name: '',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      type: 'income',
      category: 'Procedimento'
    });
  };

  const handleExport = () => {
    alert('Relatório financeiro exportado com sucesso! (Simulação)');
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
          <h1 className="font-display text-2xl md:text-3xl font-extrabold text-gray-800">Financeiro</h1>
          <p className="text-gray-400 text-sm mt-1">Abril 2026</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={handleExport}>Exportar PDF</Button>
          <Button variant="teal" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} /> Novo lançamento
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-green-400">
          <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Receita total</div>
          <div className="font-display text-2xl font-extrabold text-green-500 tracking-tight">R$ {income.toLocaleString('pt-BR')}</div>
          <div className="text-[11px] font-medium mt-1 text-green-400">Dados do mês atual</div>
        </Card>
        <Card className="border-l-4 border-l-red-400">
          <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Despesas total</div>
          <div className="font-display text-2xl font-extrabold text-red-500 tracking-tight">R$ {expense.toLocaleString('pt-BR')}</div>
          <div className="text-[11px] font-medium mt-1 text-red-400">Controle de saída</div>
        </Card>
        <Card className="border-l-4 border-l-teal-400">
          <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">Resultado líquido</div>
          <div className="font-display text-2xl font-extrabold text-teal-600 tracking-tight">R$ {(income - expense).toLocaleString('pt-BR')}</div>
          <div className="text-[11px] font-medium mt-1 text-teal-400">Saldo disponível</div>
        </Card>
        <Card className="border-l-4 border-l-amber-400">
          <div className="text-[10px] font-bold text-gray-400 uppercase mb-1">A receber</div>
          <div className="font-display text-2xl font-extrabold text-amber-600 tracking-tight">R$ {pending.toLocaleString('pt-BR')}</div>
          <div className="text-[11px] font-medium mt-1 text-amber-500">Aguardando compensação</div>
        </Card>
      </div>

      <Card title="Lançamentos recentes">
        <div className="space-y-2">
          {transactions.length > 0 ? transactions.map(item => (
            <div 
              key={item.id} 
              onClick={() => handleEdit(item)}
              className={cn(
                "flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-100 group cursor-pointer gap-4 sm:gap-0"
              )}
            >
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className={cn(
                  "p-3 rounded-xl shadow-sm ring-1 ring-inset shrink-0",
                  item.type === 'income' ? "bg-green-50 text-green-500 ring-green-100" :
                  item.type === 'expense' ? "bg-red-50 text-red-500 ring-red-100" :
                  "bg-amber-50 text-amber-500 ring-amber-100"
                )}>
                  {item.type === 'income' ? <TrendingUp size={20} /> : 
                   item.type === 'expense' ? <TrendingDown size={20} /> : 
                   <Calendar size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-gray-800 text-sm leading-tight group-hover:text-teal-700 transition-colors truncate">{item.name}</div>
                  <div className="text-[10px] md:text-xs text-gray-400 mt-0.5 flex items-center gap-1.5 font-medium">
                    {item.date} • <span className="opacity-80">{item.category}</span>
                  </div>
                </div>
              </div>
              <div className={cn(
                "font-display font-bold text-base md:text-lg tracking-tight w-full sm:w-auto text-left sm:text-right flex items-center justify-between sm:block",
                item.type === 'income' ? "text-green-500" :
                item.type === 'expense' ? "text-red-400" :
                "text-amber-500"
              )}>
                <span className="sm:hidden text-[10px] font-black text-gray-400 uppercase tracking-widest">Valor:</span>
                <div>
                  {item.type === 'income' ? '+' : item.type === 'expense' ? '-' : ''} R${item.amount.toLocaleString('pt-BR')}
                  {item.type === 'pending' && <span className="ml-1.5 text-sm opacity-60">⚠</span>}
                </div>
              </div>
            </div>
          )) : (
            <div className="py-12 text-center text-gray-300 text-[10px] font-black uppercase tracking-widest italic">
              Nenhum lançamento financeiro registrado
            </div>
          )}
        </div>
      </Card>

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingTransaction ? "Editar Registro Financeiro" : "Novo Registro Financeiro"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input 
            label="Nome / Descrição *"
            required
            placeholder="Ex: Pagamento Limpeza Ana"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input 
              label="Valor (R$) *"
              type="number"
              required
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({...formData, amount: e.target.value})}
            />
            <Input 
              label="Data *"
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select 
              label="Tipo"
              value={formData.type}
              onChange={(e) => setFormData({...formData, type: e.target.value as any})}
              options={[
                { value: 'income', label: 'Receita (+)' },
                { value: 'expense', label: 'Despesa (-)' },
                { value: 'pending', label: 'Pendente (⚠)' }
              ]}
            />
            <Input 
              label="Categoria"
              placeholder="Ex: Material, Aluguel..."
              value={formData.category}
              onChange={(e) => setFormData({...formData, category: e.target.value})}
            />
          </div>
          <div className="flex gap-3 pt-6 border-t border-gray-50">
            <Button type="button" variant="ghost" className="flex-1 justify-center py-4 rounded-2xl" onClick={handleCloseModal}>Cancelar</Button>
            <Button type="submit" variant="teal" className="flex-1 justify-center py-4 rounded-2xl shadow-xl shadow-teal-100">
              {editingTransaction ? "Salvar Alterações" : "Salvar Registro"}
            </Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
}
