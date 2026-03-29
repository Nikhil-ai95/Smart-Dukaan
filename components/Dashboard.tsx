
import React, { useMemo } from 'react';
import { 
  IndianRupee, 
  ArrowUpRight, 
  ArrowDownRight, 
  AlertCircle,
  MessageCircle,
  Clock,
  CheckCircle2,
  Trash2,
  RotateCcw,
  Users,
  Package
} from 'lucide-react';
import { LoanEntry, Product, ProductDemand } from '../types';
import { generateReminderMessage } from '../services/geminiService';
import { useTranslation } from '../src/translations';

interface DashboardProps {
  loans: LoanEntry[];
  customerCount: number;
  products: Product[];
  demands: ProductDemand[];
  onTogglePaid: (id: string) => void;
  onDelete: (id: string) => void;
  onAddClick: () => void;
  onViewLedger: () => void;
  onManageCustomers: () => void;
  onViewInventory: () => void;
  language: string;
  currencySymbol: string;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  loans, 
  customerCount,
  products,
  demands,
  onTogglePaid, 
  onDelete, 
  onAddClick, 
  onViewLedger,
  onManageCustomers,
  onViewInventory,
  language,
  currencySymbol
}) => {
  const { t } = useTranslation(language);
  const stats = useMemo(() => {
    const todayStr = new Date().toISOString().split('T')[0];
    return {
      totalOutstanding: loans.reduce((acc, l) => l.status === 'pending' ? acc + l.amount : acc, 0),
      totalCollected: loans.reduce((acc, l) => l.status === 'paid' ? acc + l.amount : acc, 0),
      pendingCount: loans.filter(l => l.status === 'pending').length,
      dueToday: loans.filter(l => l.status === 'pending' && l.dueDate === todayStr).length,
      lowStockCount: products.filter(p => p.quantity <= 5).length,
      pendingDemands: demands.filter(d => d.status === 'pending').length
    };
  }, [loans, products, demands]);

  const recentTransactions = useMemo(() => {
    return loans.slice(0, 8);
  }, [loans]);

  const handleSendReminder = async (loan: LoanEntry) => {
    const message = await generateReminderMessage(loan.customerName, loan.amount, loan.item, currencySymbol);
    const whatsappUrl = `https://wa.me/${loan.phoneNumber?.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t('businessOverview')}</h2>
        <span className="text-sm text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border dark:border-slate-700 shadow-sm">
          {new Date().toLocaleDateString(language === 'Hindi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg flex items-center justify-center">
              <ArrowUpRight size={24} />
            </div>
            <span className="text-xs font-semibold text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded">PENDING</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('totalCredit')}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{currencySymbol}{stats.totalOutstanding.toLocaleString()}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg flex items-center justify-center">
              <ArrowDownRight size={24} />
            </div>
            <span className="text-xs font-semibold text-emerald-500 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded">COLLECTED</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('totalIncome')}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{currencySymbol}{stats.totalCollected.toLocaleString()}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" onClick={onViewInventory}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center">
              <Package size={24} />
            </div>
            <span className="text-xs font-semibold text-amber-500 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded">LOW STOCK</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Items to Restock</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.lowStockCount}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" onClick={onViewInventory}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-lg flex items-center justify-center">
              <AlertCircle size={24} />
            </div>
            <span className="text-xs font-semibold text-rose-500 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 px-2 py-1 rounded">DEMANDS</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Customer Requests</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.pendingDemands}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors" onClick={onManageCustomers}>
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 rounded-lg flex items-center justify-center">
              <Users size={24} />
            </div>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('totalCustomers')}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{customerCount}</p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-lg flex items-center justify-center">
              <AlertCircle size={24} />
            </div>
            {stats.dueToday > 0 && (
              <span className="animate-pulse text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded">URGENT</span>
            )}
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{t('dueToday')}</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{stats.dueToday}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-800 dark:text-white">{t('recentTransactions')}</h3>
            <button 
              onClick={onAddClick}
              className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold hover:underline"
            >
              Add New +
            </button>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-700">
            {recentTransactions.length === 0 ? (
              <div className="p-12 text-center text-slate-400 dark:text-slate-500">
                <IndianRupee className="mx-auto mb-2 opacity-20" size={48} />
                <p>No transactions yet</p>
              </div>
            ) : (
              recentTransactions.map((loan) => (
                <div key={loan.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      loan.status === 'paid' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                    }`}>
                      {loan.customerName[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800 dark:text-white">{loan.customerName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{loan.item} • {new Date(loan.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <p className={`font-bold ${loan.status === 'paid' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                        {currencySymbol}{loan.amount}
                      </p>
                      <p className={`text-[10px] font-bold uppercase tracking-wider ${
                        loan.status === 'paid' ? 'text-emerald-500 dark:text-emerald-400' : 'text-amber-500 dark:text-amber-400'
                      }`}>
                        {loan.status}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => onTogglePaid(loan.id)}
                        className={`p-2 rounded-lg transition-colors ${
                          loan.status === 'paid' ? 'text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700' : 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30'
                        }`}
                        title={loan.status === 'paid' ? "Mark as Pending" : "Mark as Paid"}
                      >
                        {loan.status === 'paid' ? <RotateCcw size={18} /> : <CheckCircle2 size={18} />}
                      </button>
                      
                      {loan.status === 'pending' && (
                        <button 
                          onClick={() => handleSendReminder(loan)}
                          className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
                          title="Send WhatsApp Reminder"
                        >
                          <MessageCircle size={18} />
                        </button>
                      )}
                      
                      <button 
                        onClick={() => onDelete(loan.id)}
                        className="p-2 text-slate-300 dark:text-slate-600 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-500 dark:hover:text-red-400 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {recentTransactions.length > 0 && (
            <div className="p-4 border-t border-slate-100 dark:border-slate-700 text-center">
               <button onClick={onViewLedger} className="text-indigo-600 dark:text-indigo-400 text-sm font-bold hover:underline">View All Ledger Entries</button>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-indigo-700 dark:from-indigo-700 dark:to-indigo-900 p-6 rounded-2xl text-white shadow-lg">
            <h3 className="font-bold text-lg mb-2">{t('smartReminders')}</h3>
            <p className="text-indigo-100 text-sm mb-4">You have {stats.dueToday} payments due today. Sending reminders can increase collection speed by 40%.</p>
            <button 
              onClick={onViewLedger}
              className="w-full py-2 bg-white dark:bg-indigo-500 text-indigo-600 dark:text-white rounded-xl font-bold text-sm shadow-sm hover:bg-indigo-50 dark:hover:bg-indigo-600 transition-colors"
            >
              Check Due List
            </button>
          </div>
          
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/30 p-6 rounded-2xl">
            <div className="flex gap-3 items-start">
              <AlertCircle className="text-amber-600 dark:text-amber-400 flex-shrink-0" size={20} />
              <div>
                <h4 className="font-bold text-amber-900 dark:text-amber-300 text-sm">{t('creditPolicyTip')}</h4>
                <p className="text-amber-800 dark:text-amber-200 text-xs mt-1">Mark small loans as "Urgent" if not paid within 15 days to keep your cash flow healthy.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
