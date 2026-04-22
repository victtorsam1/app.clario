export interface ClinicalEvent {
  id: number;
  date: string;
  description: string;
  professional: string;
}

export interface UserProfile {
  name: string;
  specialty: string;
  cro: string;
  clinicName: string;
  planId?: 'starter' | 'profissional' | 'elite';
}

export interface ToothStatus {
  id: number; // Tooth number (1-32)
  condition: 'healthy' | 'decayed' | 'missing' | 'restored' | 'implant' | 'canal';
  notes?: string;
}

export interface Anamnese {
  medications?: string;
  allergies?: string;
  surgeries?: string;
  heartCondition?: boolean;
  diabetes?: boolean;
  hypertension?: boolean;
  smoker?: boolean;
  observations?: string;
  updatedAt: string;
}

export interface Patient {
  id: number;
  nome: string;
  tel: string;
  birthDate?: string; // ISO format YYYY-MM-DD
  ultima: string;
  trat: string;
  status: 'Ativo' | 'Inativo' | 'Inadimplente';
  history?: ClinicalEvent[];
  odontogram?: ToothStatus[];
  anamnese?: Anamnese;
}

export interface Budget {
  id: number;
  patientId: number;
  patientName: string;
  description: string;
  totalValue: number;
  date: string;
  status: 'Aberto' | 'Aprovado' | 'Rejeitado' | 'Parcelado';
  items: { description: string; value: number }[];
}

export interface Appointment {
  id: number;
  patientId: number;
  patientName: string;
  time: string;
  date: string; // ISO format YYYY-MM-DD
  status: 'Confirmado' | 'Pendente' | 'Cancelado' | 'Aguardando';
  procedure: string;
  value?: number;
  paymentStatus?: 'Pago' | 'Pendente';
}

export interface Transaction {
  id: number;
  type: 'income' | 'expense' | 'pending';
  name: string;
  date: string;
  amount: number;
  category: string;
  patientId?: number;
  installmentId?: number;
}

export interface InstallmentPlan {
  id: number;
  patientId: number;
  patientName: string;
  treatment: string;
  totalValue: number;
  parcelsCount: number;
  paidParcels: number;
  startDate: string;
  nextDueDate: string;
  status: 'Ativo' | 'Quitado' | 'Atrasado';
}

export interface StockItem {
  id: number;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  lastRestock: string;
}

export interface DocumentTemplate {
  id: string;
  title: string;
  type: 'receituario' | 'atestado' | 'contrato' | 'orientacao' | 'orcamento';
  content: string; // Markdown or simple text with placeholders
}

export interface GeneratedDocument {
  id: number;
  patientId: number;
  patientName: string;
  templateId: string;
  title: string;
  date: string;
  content: string;
}
