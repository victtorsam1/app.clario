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
  Procedure,
  LabWork,
  WaitlistItem,
  Budget,
  PatientMedia,
  CRMCampaign,
  Professional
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
  deleteAppointment: (id: number) => void;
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
  // Media
  addPatientMedia: (patientId: number, media: Omit<PatientMedia, 'id'>) => void;
  deletePatientMedia: (patientId: number, mediaId: string) => void;
  // CRM
  campaigns: CRMCampaign[];
  updateCampaign: (id: string, data: Partial<CRMCampaign>) => void;
  // Professionals
  professionals: Professional[];
  addProfessional: (prof: Omit<Professional, 'id'>) => void;
  updateProfessional: (id: string, data: Partial<Professional>) => void;
  deleteProfessional: (id: string) => void;
  // Procedures
  procedures: Procedure[];
  addProcedure: (procedure: Omit<Procedure, 'id'>) => void;
  updateProcedure: (id: number, data: Partial<Procedure>) => void;
  deleteProcedure: (id: number) => void;
  // Lab Works
  labWorks: LabWork[];
  addLabWork: (labWork: Omit<LabWork, 'id'>) => void;
  updateLabWork: (id: number, data: Partial<LabWork>) => void;
  deleteLabWork: (id: number) => void;
  // Waitlist
  waitlist: WaitlistItem[];
  addToWaitlist: (item: Omit<WaitlistItem, 'id' | 'addedAt'>) => void;
  removeFromWaitlist: (id: number) => void;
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
  const [procedures, setProcedures] = useState<Procedure[]>(() => {
    const saved = localStorage.getItem('clario_procedures');
    return saved ? JSON.parse(saved) : [
      { id: 1, name: 'Limpeza Simples (Profilaxia)', category: 'Prevenção', price: 150 },
      { id: 2, name: 'Restauração Resina', category: 'Dentística', price: 250 },
      { id: 3, name: 'Extração Simples', category: 'Cirurgia', price: 300 },
      { id: 4, name: 'Clareamento Consultório', category: 'Estética', price: 800 }
    ];
  });
  const [labWorks, setLabWorks] = useState<LabWork[]>(() => {
    const saved = localStorage.getItem('clario_labworks');
    return saved ? JSON.parse(saved) : [];
  });
  const [waitlist, setWaitlist] = useState<WaitlistItem[]>(() => {
    const saved = localStorage.getItem('clario_waitlist');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [campaigns, setCampaigns] = useState<CRMCampaign[]>(() => {
    const saved = localStorage.getItem('clario_campaigns');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Lembrete de Aniversário', type: 'birthday', status: 'active', message: 'Olá [NOME], a Clário Clínica deseja um feliz aniversário! Temos um presente para você...' },
      { id: '2', name: 'Retorno 6 Meses', type: 'retention', status: 'active', message: 'Olá [NOME], faz 6 meses desde sua última limpeza. Que tal agendar seu retorno?' }
    ];
  });
  
  const [professionals, setProfessionals] = useState<Professional[]>(() => {
    const saved = localStorage.getItem('clario_professionals');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Dr. Cláudio Silva', specialty: 'Clínico Geral', commission: 40, active: true }
    ];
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
    localStorage.setItem('clario_procedures', JSON.stringify(procedures));
  }, [procedures]);

  useEffect(() => {
    localStorage.setItem('clario_labworks', JSON.stringify(labWorks));
  }, [labWorks]);

  useEffect(() => {
    localStorage.setItem('clario_waitlist', JSON.stringify(waitlist));
  }, [waitlist]);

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

  const deleteAppointment = (id: number) => {
    setAppointments(prev => prev.filter(a => a.id !== id));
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

    // If linked to an appointment, mark it as Parcelado
    if (plan.appointmentId) {
      setAppointments(prev => prev.map(a => a.id === plan.appointmentId ? { ...a, paymentStatus: 'Parcelado' } : a));
    }

    // Remove any 'pending' transaction that matches this patient and amount 
    // OR matches the specific appointmentId to avoid double counting "A Receber"
    setTransactions(prev => prev.filter(t => 
      !(t.type === 'pending' && (
        (t.patientId === plan.patientId && Math.abs(t.amount - plan.totalValue) < 0.01) ||
        (plan.appointmentId && t.appointmentId === plan.appointmentId)
      ))
    ));
    
    // Also clear Inadimplente status if it was set
    setPatients(prev => prev.map(p => 
      p.id === plan.patientId ? { ...p, status: 'Ativo' } : p
    ));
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
    const prof = professionals.find(p => p.id === appointment.professionalId);
    updatePatientHistory(appointment.patientId, {
      date: new Date().toLocaleDateString('pt-BR'),
      description: evolution,
      professional: prof?.name || userProfile?.name || 'Cirurgião Dentista'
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
        patientId: appointment.patientId,
        appointmentId: appointment.id
      });
    }
  };

  const confirmPayment = (id: number) => {
    // 1. Update Appointment Status
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, paymentStatus: 'Pago' } : a));
    
    // 2. Handle Transaction Transition
    setTransactions(prev => {
      // We use the appointments from outer scope which might be stale in a batch update,
      // but in this state architecture it's generally okay since confirmPayment is usually triggered by user action.
      const appointment = appointments.find(a => a.id === id);
      if (!appointment) return prev;

      const existingPendingIndex = prev.findIndex(t => t.appointmentId === id && t.type === 'pending');
      
      if (existingPendingIndex > -1) {
        // Update the existing pending transaction to income
        const updated = [...prev];
        updated[existingPendingIndex] = {
          ...updated[existingPendingIndex],
          type: 'income',
          name: `Pgto: ${appointment.patientName} (${appointment.procedure})`,
          date: new Date().toISOString().split('T')[0]
        };
        return updated;
      } else {
        // Add new income transaction if none was pending
        const newTransaction: Transaction = {
          id: Date.now(),
          name: `Pgto: ${appointment.patientName} (${appointment.procedure})`,
          amount: appointment.value || 0,
          date: new Date().toISOString().split('T')[0],
          type: 'income',
          category: 'Procedimento',
          patientId: appointment.patientId,
          appointmentId: appointment.id
        };
        return [newTransaction, ...prev];
      }
    });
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

  const addProcedure = (procedure: Omit<Procedure, 'id'>) => {
    const newProcedure = { ...procedure, id: Date.now() };
    setProcedures(prev => [newProcedure, ...prev]);
  };

  const updateProcedure = (id: number, data: Partial<Procedure>) => {
    setProcedures(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const deleteProcedure = (id: number) => {
    setProcedures(prev => prev.filter(p => p.id !== id));
  };

  const addLabWork = (labWork: Omit<LabWork, 'id'>) => {
    const newLabWork = { ...labWork, id: Date.now() };
    setLabWorks(prev => [newLabWork, ...prev]);
  };

  const updateLabWork = (id: number, data: Partial<LabWork>) => {
    setLabWorks(prev => prev.map(l => l.id === id ? { ...l, ...data } : l));
  };

  const deleteLabWork = (id: number) => {
    setLabWorks(prev => prev.filter(l => l.id !== id));
  };

  const addToWaitlist = (item: Omit<WaitlistItem, 'id' | 'addedAt'>) => {
    const newItem = { 
      ...item, 
      id: Date.now(), 
      addedAt: new Date().toLocaleDateString('pt-BR') 
    };
    setWaitlist(prev => [...prev, newItem]);
  };

  const removeFromWaitlist = (id: number) => {
    setWaitlist(prev => prev.filter(item => item.id !== id));
  };

  const addPatientMedia = (patientId: number, media: Omit<PatientMedia, 'id'>) => {
    const newMedia: PatientMedia = { ...media, id: Math.random().toString(36).substr(2, 9) };
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        return { ...p, media: [...(p.media || []), newMedia] };
      }
      return p;
    }));
  };

  const deletePatientMedia = (patientId: number, mediaId: string) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        return { ...p, media: (p.media || []).filter(m => m.id !== mediaId) };
      }
      return p;
    }));
  };

  const updateCampaign = (id: string, data: Partial<CRMCampaign>) => {
    setCampaigns(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
  };

  const addProfessional = (prof: Omit<Professional, 'id'>) => {
    const newProf = { ...prof, id: Math.random().toString(36).substr(2, 9) };
    setProfessionals(prev => [...prev, newProf]);
  };

  const updateProfessional = (id: string, data: Partial<Professional>) => {
    setProfessionals(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
  };

  const deleteProfessional = (id: string) => {
    setProfessionals(prev => prev.filter(p => p.id !== id));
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
      deleteAppointment,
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
      procedures,
      addProcedure,
      updateProcedure,
      deleteProcedure,
      labWorks,
      addLabWork,
      updateLabWork,
      deleteLabWork,
      waitlist,
      addToWaitlist,
      removeFromWaitlist,
      updatePatientHistory,
      updateToothStatus,
      updateAnamnese,
      completeAppointment,
      login,
      signup,
      updateProfile,
      logout,
      campaigns,
      updateCampaign,
      addPatientMedia,
      deletePatientMedia,
      professionals,
      addProfessional,
      updateProfessional,
      deleteProfessional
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
