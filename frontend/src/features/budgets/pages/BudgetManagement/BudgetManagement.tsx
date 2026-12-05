import { DateFilter, SelectFilter, type FilterOption } from '@/components/Filters';
import type { BudgetsQuery, Budget } from '@/features/budgets/types';
import { budgetsService } from '@/features/budgets/budgets.service';
import { EntityManagement, type EntityConfig, type FiltersProps } from '@/components/EntityManagement/EntityManagement';
import { EnumBudgetStatus } from '@/types/types';
import { QUERY_KEYS } from '@/lib/queryKeys';
import { formatDateAR } from '@/lib/utils';
import { useState } from 'react';
import styles from './BudgetManagement.module.css'
import { X, Download, Printer} from 'lucide-react';
import DetailBudget from '@/features/budgets/components/DetailBudgets/DetailBudget';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import ConfirmDialog from '@/components/Common/ConfirmDialog/ConfirmDialog';

const BudgetFilters = ({ query, updateQuery }: FiltersProps<BudgetsQuery>)=>{
        const options : FilterOption<EnumBudgetStatus>[] = Object.values(EnumBudgetStatus).map((value)=>
            ({
                value,
                label: value,
            })
        );
        return(
            <>
                <SelectFilter
                    label="Estado del Presupuesto"
                    value={query.ofStatus}
                    onChange = {(v) => updateQuery({ofStatus : v})}
                    options = {options}
                />
                <DateFilter
                    label="Rango Fecha: Fecha Desde"
                    value = {query.ofDateFrom}
                    onChange = {(v) => updateQuery({ofDateFrom:v})}
                    
                />
                <DateFilter
                    label="Rango Fecha: Fecha Hasta"
                    value = {query.ofDateTo}
                    onChange = {(v) => updateQuery({ofDateTo:v})}
                />
            </>
        )
};

const getErrorMessage = (error: unknown): string => {
    const err = error as { response?: { data?: { error?: { message?: string } } }; message?: string };
    return err?.response?.data?.error?.message ?? err?.message ?? 'No se pudo eliminar el presupuesto';
};

const BudgetManagement = () => {
   const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [notice, setNotice] = useState<string | null>(null);
    const [detailBudget, setDetailBudget] = useState<{ budget: Budget; clearSelection: () => void } | null>(null);
    const [budgetToDelete, setBudgetToDelete] = useState<Budget | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    
    const deleteMutation = useMutation({
        mutationFn: (id: string) => budgetsService.remove(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: QUERY_KEYS.budgets });
            setBudgetToDelete(null);
            setDeleteError(null);
        },
        onError: (error) => setDeleteError(getErrorMessage(error)),
    });
    const closeDeleteDialog = () => {
        if (deleteMutation.isPending) return;
        setBudgetToDelete(null);
        setDeleteError(null);
    };

    const handleConfirmDelete = () => {
        if (!budgetToDelete || deleteMutation.isPending) return;
        setDeleteError(null);
        deleteMutation.mutate(String(budgetToDelete.id_budget));
    };

    const budgetConfig: EntityConfig<Budget, BudgetsQuery> = {
        title:"Presupuestos",
        queryKey : QUERY_KEYS.budgets,
        queryFn: budgetsService.getAll,
        idField: 'id_budget',
        columns: [
            {key: 'nroBudget', label:'Numero'},
            {key:'budgetDate', label:'Fecha Presupuesto', render: (budget) => formatDateAR(budget.budgetDate)},
            {key:'status', label:'Estado Presupuesto'},
            {key: 'order', label:'Numero Orden', render: (budget) => budget.order?.nroOrder ?? '---'},
            {
                key: 'id_budget',
                label: 'Descargar',
                render: (budget) => (
                    <button
                        type="button"
                        title="Ver / descargar PDF"
                        onClick={(e) => {
                            e.stopPropagation(); // por si la fila o la card tiene su propio onClick
                            navigate(`/showBudget/${budget.id_budget}`);
                        }}
                        className={styles.downloadButton}
                    >
                        <Download size={18}/>
                        |
                        <Printer size={18}/>
                    </button>
                ),
            },
        ],
        actions: [
            {label:'Eliminar', variant: 'primary', selection: 1, onClick: ([budget]) =>{if(!budget){setNotice('No seleccionaste ningún presupuesto para eliminar.');return}; setBudgetToDelete(budget);}}
        ],
        card: {titleField:'nroBudget'},
        searchPlaceholder: 'Buscar por Numero de Presupuesto',
        filterKeys: ['ofStatus','ofDateFrom', 'ofDateTo'],
        initialQuery: { page: 1, limit: 10 },
        onItemClick:(budget, {clearSelection})=> setDetailBudget({budget, clearSelection}),
    };
    return(
        <>
            <EntityManagement 
                config={budgetConfig}
                Filters={BudgetFilters}
            />
            {detailBudget &&
            <div
                className={styles.modalOverlay}
                onClick={() => {
                detailBudget.clearSelection();
                setDetailBudget(null);
                }}
            >
                <div
                className={styles.modalContent}
                onClick={(event) => event.stopPropagation()}
                >
                    <button
                        type="button"
                        className={styles.closeModalButton}
                        aria-label="Cerrar modal"
                        title="Cerrar"
                        onClick={() => {
                            detailBudget.clearSelection();
                            setDetailBudget(null);
                        }}
                        >
                        <X size={20} aria-hidden="true" />
                    </button>
                        <DetailBudget budget={detailBudget.budget}/>
                </div>
            </div>
            }
            <ConfirmDialog
                open={budgetToDelete !== null}
                title="Eliminar presupuesto"
                message={
                    deleteError ??
                    `¿Seguro que querés eliminar el presupuesto N° ${budgetToDelete?.nroBudget}? Esta acción no se puede deshacer.`
                }
                confirmLabel={deleteMutation.isPending ? 'Eliminando...' : 'Eliminar'}
                cancelLabel="Cancelar"
                danger
                onConfirm={handleConfirmDelete}
                onCancel={closeDeleteDialog}
            />
            <ConfirmDialog
                open={notice !== null}
                title="Nada seleccionado"
                message={notice ?? ''}
                confirmLabel="Entendido"
                cancelLabel="Cerrar"
                onConfirm={() => setNotice(null)}
                onCancel={() => setNotice(null)}
            />
        </>
    )
}
export default BudgetManagement;