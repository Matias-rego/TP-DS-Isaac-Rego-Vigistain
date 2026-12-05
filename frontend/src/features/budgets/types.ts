import type { BaseQuery } from '@/types/pagination';
import type { EnumBudgetStatus } from '@/types/types';
import type { AddedCost } from '@/features/addedCosts/types';
import type { Payment } from '@/features/payments/types';
import type{ Order } from '@/types/types';

export interface Budget {
  id_budget: string;
  nroBudget: number;
  id_order: string;
  order?: Order;
  laborCost: number;
  discount: number;
  status: EnumBudgetStatus;
  budgetDate: Date;
  payments?: Payment[];
  addedCosts: AddedCost[];
  clientSuggestion?: string | null;
}

export interface CreateBudgetDto {
  id_order: string;
  laborCost: number;
  discount?: number;
}

export interface UpdateBudgetDto {
  laborCost?: number;
  discount?: number;
  status?: EnumBudgetStatus;
}

export interface BudgetsQuery extends BaseQuery {
  sortBy?: 'laborCost' | 'estimatedTotal' | 'status';
  ofStatus?: EnumBudgetStatus;
  ofDateFrom?: string;
  ofDateTo?: string;
}

// Respuesta pública del cliente (link por mail)
export type BudgetDecision = 'approved' | 'rejected' | 'suggestion';
export interface BudgetRespondDto {
  decision: BudgetDecision;
  client_suggestion?: string; // obligatorio si decision === 'suggestion'
}
