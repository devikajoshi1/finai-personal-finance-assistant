import { ArrowLeftRight, Calendar, Plus, Search } from "lucide-react";
import { useState } from "react";
import ConfirmDelete from "../components/ConfirmDelete";
import EmptyState from "../components/EmptyState";
import Modal from "../components/Modal";
import Pagination from "../components/Pagination";
import TransactionForm from "../components/TransactionForm";
import TransactionTable from "../components/TransactionTable";
import TransactionTableSkeleton from "../components/TransactionTableSkeleton";
import { useAuth } from "../hooks/useAuth";
import { useTransactions } from "../hooks/useTransactions";
import { addTransaction, deleteTransaction, updateTransaction } from "../services/transactions";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "../utils/categories";
import { formatCurrency, formatMonth } from "../utils/format";
import "./Transactions.css";

const TYPE_OPTIONS =[
    {value: 'all', label: 'All'},
    {value: 'income', label: 'Income'},
    {value: 'expense', label: 'Expense'},
];


const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
 const PAGE_SIZE = 8;


function Transactions() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null);
    const [deletingTx, setDeletingTx] = useState(null);
    const [search, setSearch] = useState('');
    const[typeFilter, setTypeFilter] = useState('all');
    const [monthFilter, setMonthFilter] = useState('all');
    const [page, setPage] = useState(1);
    const[categoryFilter, setCategoryFilter] = useState('all');

    const {user} = useAuth();
    const{ transactions, loading, error } = useTransactions();

    const months = [...new Set(transactions.map((t) => t.date.slice(0, 7)))];

    const query = search.trim().toLowerCase();
    const filtered = transactions.filter((t) => {
        const matchesType = typeFilter === 'all' || t.type === typeFilter;
        const matchesMonth = monthFilter === 'all' || t.date.startsWith(monthFilter);
        const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
        const text = `${t.title} ${t.note ?? ''}`.toLowerCase();
        const matchesSearch = text.includes(query);
        return matchesType && matchesMonth && matchesCategory && matchesSearch;
    });


    const income = filtered
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    const expenses = filtered
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    const net = income - expenses;


    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    function clearFilters(){
        setSearch('');
        setTypeFilter('all');
        setMonthFilter('all');
        setCategoryFilter('all');
        setPage(1);
    }


    async function handleAdd(data){
        await addTransaction(user.uid, data);
        setIsModalOpen(false);
    }

    async function handleEdit(data){
        await updateTransaction(user.uid, editingTx.id, data);
        setEditingTx(null);
    }

    async function handleDelete(){
        await deleteTransaction(user.uid, deletingTx.id);
        setDeletingTx(null);
    }

    return(
        <div>
           
           <div className="toolbar">
            <div className="input search">
                <Search size={18}/>
                <input 
                    type="search" 
                    placeholder="Search by name or note..."
                    aria-label="Search transactions"
                    value={search}
                    onChange={(e)=> setSearch(e.target.value)}
                />
            </div>

            <div className="input filter-select">
                <Calendar size={18} />
                <select
                    aria-label="Filter by month"
                    value={monthFilter} 
                    onChange={(e)=>setMonthFilter(e.target.value)}
                >
                    <option value="all">All months</option>
                    {months.map((m)=>(
                        <option value={m} key={m}>{formatMonth(m)}</option>
                    ))}
                </select>
            </div>

            <div className="input filter-select">
                <select 
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e)=> setCategoryFilter(e.target.value)}
                >
                    <option value="all">All categories</option>
                    {ALL_CATEGORIES.map((c)=>(
                        <option value={c} key={c}>{c}</option>
                    ))}
                </select>
            </div>

            <div className="segmented" role="group" aria-label="Filter by type">
                {TYPE_OPTIONS.map((option)=>(
                    <button
                        key={option.value}
                        type="button"
                        className={typeFilter === option.value ? 'active' : ''}
                        aria-pressed={typeFilter === option.value}
                        onClick={()=> setTypeFilter(option.value)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            <button className="btn btn-primary toolbar-add" onClick={()=>setIsModalOpen(true)}>
                <Plus size={18} />Add transaction
            </button>
           </div>

           
            {!loading && transactions.length > 0 && (
                <div className="summary">
                    <div>
                        <span className="summary-label">Showing</span>
                        <span className="summary-value">
                            {filtered.length} {filtered.length === 1 ? 'transaction' : 'transactions'}
                        </span>
                    </div>
                    <div>
                        <span className="summary-label">Income</span>
                        <span className="summary-value c-income">+ {formatCurrency(income)}</span>
                    </div>
                    <div>
                        <span className="summary-label">Expenses</span>
                        <span className="summary-value c-expense">− {formatCurrency(expenses)}</span>
                    </div>
                    <div>
                        <span className="summary-label">Net</span>
                        <span className="summary-value">
                            {net >= 0 ? '+ ' : '− '}{formatCurrency(Math.abs(net))}
                        </span>
                    </div>
                </div>
            )}    

            {loading && <TransactionTableSkeleton/> }
            {error && <div className="alert-error" role="alert">{error}</div>}

            {!loading && transactions.length === 0 &&(
                <EmptyState
                    icon={ArrowLeftRight}
                    title="No transactions yet"
                    text="Add your first income or expense and FinAI will start tracking your money."                    
                >
                    <button className="btn btn-primary" onClick={()=> setIsModalOpen(true)}>
                        <Plus size={18} /> Add transaction
                    </button>
                </EmptyState>
            )}

            {!loading && transactions.length > 0 && filtered.length === 0 &&(
                <EmptyState
                    icon={ArrowLeftRight}
                    title="No transactions found"
                    text = "Nothing matches your search or filters. Try a different month or category , or add a new transaction."
                >
                    <button className="btn btn-secondary" onClick={clearFilters}>
                        Clear filters
                    </button>
                    <button className="btn btn-primary" onClick={()=>setIsModalOpen(true)}>
                        <Plus size={18} />Add transaction
                    </button>
                </EmptyState>
            )}

            {!loading && filtered.length > 0 &&(
                              <TransactionTable
                    transactions={pageItems}
                    onEdit={setEditingTx}
                    onDelete={setDeletingTx}
                >
                    {totalPages > 1 && (
                        <Pagination
                            page={safePage}
                            totalPages={totalPages}
                            totalItems={filtered.length}
                            pageSize={PAGE_SIZE}
                            onChange={setPage}
                        />
                    )}
                </TransactionTable>
            )}

            {isModalOpen &&(
                <Modal 
                    title="Add transaction"
                    subtitle="Type it like a message - AI fills the rest."
                    onClose={()=> setIsModalOpen(false)}
                >
                    <TransactionForm 
                        onSubmit={handleAdd}
                        onCancel={() => setIsModalOpen(false)}
                    />
                </Modal>
            )}

            {editingTx &&(
                <Modal
                    title ="Edit transaction"
                    subtitle="Change any field and save."
                    onClose={()=>setEditingTx(null)}
                >
                    <TransactionForm
                        initialData={editingTx}
                        onSubmit={handleEdit}
                        onCancel={()=> setEditingTx(null)}
                    />
                </Modal>
            )}

            {deletingTx &&(
                <ConfirmDelete
                    title="Delete transaction?"
                    message={`"${deletingTx.title}" (${formatCurrency(deletingTx.amount)}) will be removed. This can't be undone.`}
                    onConfirm={handleDelete}
                    onCancel={()=> setDeletingTx(null)}                    
                />
            )}

        </div>
    );
}

export default Transactions;