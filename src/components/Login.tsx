import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, Card } from './UI';
import { useApp } from '../context/AppContext';
import { Stethoscope, Lock, Mail, ArrowRight, ArrowLeft, AlertCircle } from 'lucide-react';

export function Login({ initialMode = 'login', onBack }: { initialMode?: 'login' | 'signup', onBack: () => void }) {
  const { login, signup } = useApp();
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (isLogin) {
      login(formData.email);
    } else {
      if (formData.password !== formData.confirmPassword) {
        setError('As senhas não coincidem!');
        return;
      }
      signup(formData.email);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FDFB] flex flex-col items-center justify-center p-4 relative">
      <button 
        onClick={onBack}
        className="absolute top-8 left-8 flex items-center gap-2 text-gray-400 font-bold text-sm hover:text-teal-600 transition-colors group"
      >
        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
        Voltar para a Landing
      </button>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-100">
              <Stethoscope className="text-white" size={24} />
            </div>
            <span className="font-display text-2xl font-black text-teal-600 tracking-tighter italic">Clario<span className="text-gray-800">.app</span></span>
          </div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">
            {isLogin ? 'Bem-vindo de volta!' : 'Crie sua conta grátis'}
          </h1>
          <p className="text-gray-400 font-medium text-sm mt-1">
            {isLogin ? 'Acesse seu painel clínico' : 'Comece a organizar seu consultório hoje'}
          </p>
        </div>

        <Card className="shadow-2xl shadow-teal-500/5 border-gray-100/50 p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 animate-in fade-in slide-in-from-top-1">
              <AlertCircle size={18} />
              <p className="text-xs font-bold">{error}</p>
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">E-mail Profissional</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input 
                  type="email"
                  required
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                  placeholder="exemplo@doutor.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Senha</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                <input 
                  type="password"
                  required
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            {!isLogin && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-1.5"
              >
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">Confirmar Senha</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
                  <input 
                    type="password"
                    required
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3.5 pl-12 pr-4 outline-none focus:border-teal-400 focus:bg-white transition-all font-medium text-sm"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </motion.div>
            )}

            <Button type="submit" variant="teal" className="w-full py-4 justify-center shadow-xl shadow-teal-100 group">
              {isLogin ? 'Entrar no Sistema' : 'Criar Minha Conta'}
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-50 text-center">
            <p className="text-sm text-gray-400 font-medium">
              {isLogin ? 'Não tem uma conta?' : 'Já possui uma conta?'}
              <button 
                onClick={() => setIsLogin(!isLogin)}
                className="ml-1 text-teal-600 font-black hover:underline underline-offset-4"
              >
                {isLogin ? 'Cadastre-se' : 'Faça Login'}
              </button>
            </p>
          </div>
        </Card>

        {isLogin && (
          <div className="text-center mt-6">
            <button className="text-xs font-bold text-gray-300 hover:text-gray-400 transition-colors">
              Esqueci minha senha
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
