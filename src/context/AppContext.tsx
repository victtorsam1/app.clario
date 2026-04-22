import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { 
  Patient, 
  Appointment, 
  Transaction, 
  UserProfile, 
  ClinicalEvent,
  ToothStatus,
  InstallmentPlan,
  StockItem,
  DocumentTemplate,
  GeneratedDocument,
  Anamnese,
  Budget
} from '../types';
import { INITIAL_PATIENTS, INITIAL_APPOINTMENTS, INITIAL_TRANSACTIONS } from '../data/mockData';

interface AppContextType {
  patients: Patient[];
  appointments: Appointment[];
  transactions: Transaction[];
  installments: InstallmentPlan[];
  userProfile: UserProfile | null;
  isAuthenticated: boolean;
  addPatient: (patient: Omit<Patient, 'id'>) => void;
  updatePatient: (id: number, data: Partial<Patient>) => void;
  deletePatient: (id: number) => void;
  addAppointment: (appointment: Omit<Appointment, 'id'>) => void;
  updateAppointment: (id: number, data: Partial<Appointment>) => void;
  updateAppointmentStatus: (id: number, status: Appointment['status'] | 'Finalizado') => void;
  confirmPayment: (id: number) => void;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: number, data: Partial<Transaction>) => void;
  addInstallmentPlan: (plan: Omit<InstallmentPlan, 'id' | 'paidParcels' | 'status'>) => void;
  updateInstallmentPlan: (id: number, data: Partial<InstallmentPlan>) => void;
  payInstallment: (planId: number) => void;
  updatePatientHistory: (patientId: number, event: Omit<ClinicalEvent, 'id'>) => void;
  updateToothStatus: (patientId: number, tooth: ToothStatus) => void;
  updateAnamnese: (patientId: number, anamnese: Anamnese) => void;
  completeAppointment: (appointmentId: number, evolution: string, paymentReceived: boolean) => void;
  // Stock
  stock: StockItem[];
  addStockItem: (item: Omit<StockItem, 'id'>) => void;
  updateStockItem: (id: number, data: Partial<StockItem>) => void;
  deleteStockItem: (id: number) => void;
  // Documents
  documents: GeneratedDocument[];
  addDocument: (doc: Omit<GeneratedDocument, 'id'>) => void;
  deleteDocument: (id: number) => void;
  // Budgets
  budgets: Budget[];
  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (id: number, data: Partial<Budget>) => void;
  deleteBudget: (id: number) => void;
  login: (email: string) => void;
  signup: (email: string) => void;
  updateProfile: (profile: UserProfile) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('clario_patients');
    return saved ? JSON.parse(saved) : [];
  });
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('clario_appointments');
    return saved ? JSON.parse(saved) : [];
  });
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('clario_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [installments, setInstallments] = useState<InstallmentPlan[]>(() => {
    const saved = localStorage.getItem('clario_installments');
    return saved ? JSON.parse(saved) : [];
  });
  const [stock, setStock] = useState<StockItem[]>(() => {
    const saved = localStorage.getItem('clario_stock');
    return saved ? JSON.parse(saved) : [];
  });
  const [documents, setDocuments] = useState<GeneratedDocument[]>(() => {
    const saved = localStorage.getItem('clario_documents');
    return saved ? JSON.parse(saved) : [];
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('clario_budgets');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('clarioapp_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('clarioapp_auth') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('clario_patients', JSON.stringify(patients));
  }, [patients]);

  useEffect(() => {
    localStorage.setItem('clario_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('clario_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('clario_installments', JSON.stringify(installments));
  }, [installments]);

  useEffect(() => {
    localStorage.setItem('clario_stock', JSON.stringify(stock));
  }, [stock]);

  useEffect(() => {
    localStorage.setItem('clario_documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('clario_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('clarioapp_profile', JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem('clarioapp_auth', String(isAuthenticated));
  }, [isAuthenticated]);

  const login = (email: string) => {
    setIsAuthenticated(true);
  };

  const signup = (email: string) => {
    setIsAuthenticated(true);
  };

  const updateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUserProfile(null);
    setPatients([]);
    setAppointments([]);
    setTransactions([]);
    setInstallments([]);
    setStock([]);
    setDocuments([]);
    localStorage.removeItem('clarioapp_auth');
    localStorage.removeItem('clarioapp_profile');
    localStorage.removeItem('clario_patients');
    localStorage.removeItem('clario_appointments');
    localStorage.removeItem('clario_transactions');
    localStorage.removeItem('clario_installments');
    localStorage.removeItem('clario_stock');
    localStorage.removeItem('clario_documents');
  };

  const addPatient = (patient: Omit<Patient, 'id'>) => {
    const newPatient = { ...patient, id: Date.now() };
    setPatients(prev => [newPatient, ...prev]);
  };

  const updatePatient = (id: number, data: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const deletePatient = (id: number) => {
    setPatients(prev => prev.filter(p => p.id !== id));
    setAppointments(prev => prev.filter(a => a.patientId !== Number(id)));
    setInstallments(prev => prev.filter(i => i.patientId !== Number(id)));
  };

  const addAppointment = (appointment: Omit<Appointment, 'id'>) => {
    const newAppointment = { ...appointment, id: Date.now() };
    setAppointments(prev => [newAppointment, ...prev]);
  };

  const updateAppointment = (id: number, data: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
  };

  const updateAppointmentStatus = (id: number, status: Appointment['status'] | 'Finalizado') => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: status as any } : a));
  };

  const addInstallmentPlan = (plan: Omit<InstallmentPlan, 'id' | 'paidParcels' | 'status'>) => {
    const newPlan: InstallmentPlan = {
      ...plan,
      id: Date.now(),
      paidParcels: 0,
      status: 'Ativo'
    };
    setInstallments(prev => [newPlan, ...prev]);
  };

  const updateInstallmentPlan = (id: number, data: Partial<InstallmentPlan>) => {
    setInstallments(prev => prev.map(i => i.id === id ? { ...i, ...data } : i));
  };

  const payInstallment = (planId: number) => {
    setInstallments(prev => prev.map(plan => {
      if (plan.id === planId) {
        const newPaidParcels = plan.paidParcels + 1;
        const isPaidInFull = newPaidParcels >= plan.parcelsCount;
        const parcelValue = plan.totalValue / plan.parcelsCount;

        // Register income transaction
        addTransaction({
          name: `Parcela ${newPaidParcels}/${plan.parcelsCount}: ${plan.patientName}`,
          amount: parcelValue,
          date: new Date().toISOString().split('T')[0],
          type: 'income',
          category: 'Procedimento',
          patientId: plan.patientId,
          installmentId: plan.id
        });

        return {
          ...plan,
          paidParcels: newPaidParcels,
          status: isPaidInFull ? 'Quitado' : 'Ativo'
        };
      }
      return plan;
    }));
  };

  const updatePatientHistory = (patientId: number, event: Omit<ClinicalEvent, 'id'>) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        const newEvent = { ...event, id: Date.now() };
        return { 
          ...p, 
          history: [newEvent, ...(p.history || [])],
          ultima: event.date
        };
      }
      return p;
    }));
  };

  const updateToothStatus = (patientId: number, tooth: ToothStatus) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        const currentOdontogram = p.odontogram || [];
        const toothIndex = currentOdontogram.findIndex(t => t.id === tooth.id);
        
        let newOdontogram;
        if (toothIndex > -1) {
          newOdontogram = [...currentOdontogram];
          newOdontogram[toothIndex] = tooth;
        } else {
          newOdontogram = [...currentOdontogram, tooth];
        }
        
        return { ...p, odontogram: newOdontogram };
      }
      return p;
    }));
  };

  const completeAppointment = (appointmentId: number, evolution: string, paymentReceived: boolean) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;

    // 1. Mark appointment as finished (or just update status if we had 'Finalizado')
    updateAppointmentStatus(appointmentId, 'Finalizado' as any);

    // 2. Add Clinical Evolution
    updatePatientHistory(appointment.patientId, {
      date: new Date().toLocaleDateString('pt-BR'),
      description: evolution,
      professional: userProfile?.name || 'Cirurgião Dentista'
    });

    // 3. Handle Payment
    if (paymentReceived) {
      confirmPayment(appointmentId);
    } else if (appointment.value) {
      // If not paid, update patient status to Inadimplente (optional logic)
      setPatients(prev => prev.map(p => 
        p.id === appointment.patientId ? { ...p, status: 'Inadimplente' } : p
      ));
      
      // Also register as a pending transaction
      addTransaction({
        name: `A RECEBER: ${appointment.patientName} (${appointment.procedure})`,
        amount: appointment.value,
        date: appointment.date,
        type: 'pending',
        category: 'Procedimento',
        patientId: appointment.patientId
      });
    }
  };

  const confirmPayment = (id: number) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        // Find appointment to create a transaction
        if (a.value && a.paymentStatus !== 'Pago') {
          addTransaction({
            name: `Pgto: ${a.patientName} (${a.procedure})`,
            amount: a.value,
            date: new Date().toISOString().split('T')[0],
            type: 'income',
            category: 'Procedimento',
            patientId: a.patientId
          });
        }
        return { ...a, paymentStatus: 'Pago' };
      }
      return a;
    }));
  };

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = { ...transaction, id: Date.now() };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const updateTransaction = (id: number, data: Partial<Transaction>) => {
    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...data } : t));
  };

  const addStockItem = (item: Omit<StockItem, 'id'>) => {
    const newItem = { ...item, id: Date.now() };
    setStock(prev => [newItem, ...prev]);
  };

  const updateStockItem = (id: number, data: Partial<StockItem>) => {
    setStock(prev => prev.map(item => item.id === id ? { ...item, ...data } : item));
  };

  const deleteStockItem = (id: number) => {
    setStock(prev => prev.filter(item => item.id !== id));
  };

  const updateAnamnese = (patientId: number, anamnese: Anamnese) => {
    setPatients(prev => prev.map(p => p.id === patientId ? { ...p, anamnese } : p));
  };

  const addBudget = (budget: Omit<Budget, 'id'>) => {
    const newBudget = { ...budget, id: Date.now() };
    setBudgets(prev => [newBudget, ...prev]);
  };

  const updateBudget = (id: number, data: Partial<Budget>) => {
    setBudgets(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
  };

  const deleteBudget = (id: number) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const addDocument = (doc: Omit<GeneratedDocument, 'id'>) => {
    const newDoc = { ...doc, id: Date.now() };
    setDocuments(prev => [newDoc, ...prev]);
  };

  const deleteDocument = (id: number) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  return (
    <AppContext.Provider value={{
      patients,
      appointments,
      transactions,
      installments,
      userProfile,
      isAuthenticated,
      addPatient,
      updatePatient,
      deletePatient,
      addAppointment,
      updateAppointment,
      updateAppointmentStatus,
      confirmPayment,
      addTransaction,
      updateTransaction,
      addInstallmentPlan,
      updateInstallmentPlan,
      payInstallment,
      addStockItem,
      updateStockItem,
      deleteStockItem,
      stock,
      documents,
      addDocument,
      deleteDocument,
      budgets,
      addBudget,
      updateBudget,
      deleteBudget,
      updatePatientHistory,
      updateToothStatus,
      updateAnamnese,
      completeAppointment,
      login,
      signup,
      updateProfile,
      logout
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
