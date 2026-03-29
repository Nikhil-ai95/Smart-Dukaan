
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MessageCircle, 
  CheckCircle2, 
  Trash2, 
  Phone, 
  RotateCcw, 
  Calendar,
  Save,
  X
} from 'lucide-react';
import { LoanEntry } from '../types';
import { generateReminderMessage } from '../services/geminiService';
import { useTranslation } from '../src/translations';

interface CustomerListProps {
  loans: LoanEntry[];
  language: string;
  currencySymbol: string;
  onTogglePaid: (id: string) => void;
  onUpdateLoan: (id: string, updates: Partial<LoanEntry>) => void;
  onDelete: (id: string) => void;
}

const CustomerList: React.FC<CustomerListProps> = ({ loans, language, currencySymbol, onTogglePaid, onUpdateLoan, onDelete }) => {
  const { t } = useTranslation(language);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'paid'>('all');
  const [editingDateId, setEditingDateId] = useState<string | null>(null);
  const [tempDate, setTempDate] = useState('');

  const filteredLoans = useMemo(() => {
    return loans.filter(loan => {
      const matchesSearch = 
        loan.customerName.toLowerCase().includes(search.toLowerCase()) ||
        loan.item.toLowerCase().includes(search.toLowerCase()) ||
        loan.phoneNumber?.includes(search);
      
      const matchesFilter = filter === 'all' || loan.status === filter;
      
      return matchesSearch && matchesFilter;
    });
  }, [loans, search, filter]);

  const handleReminder = async (loan: LoanEntry) => {
    const msg = await generateReminderMessage(loan.customerName, loan.amount, loan.item, currencySymbol);
    window.open(`https://wa.me/${loan.phoneNumber?.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const startEditingDate = (loan: LoanEntry) => {
    setEditingDateId(loan.id);
    setTempDate(loan.dueDate);
  };

  const saveDate = (id: string) => {
    onUpdateLoan(id, { dueDate: tempDate });
    setEditingDateId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Customer Records</h2>
          <p className="text-slate-500">Manage and search all digital ledger entries.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text"
              placeholder="Search name or item..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select 
            value={filter}
            onChange={e => setFilter(e.target.value as any)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-600"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Settled</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Item & Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Due Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    No matching records found.
                  </td>
                </tr>
              ) : (
                filteredLoans.map(loan => (
                  <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                          loan.status === 'paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {loan.customerName[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{loan.customerName}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Phone size={10} /> {loan.phoneNumber || 'N/A'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">{loan.item}</p>
                      <p className="text-xs text-slate-500">{new Date(loan.date).toLocaleDateString()}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className={`font-bold ${loan.status === 'paid' ? 'text-emerald-600' : 'text-slate-900'}`}>
                        {currencySymbol}{loan.amount}
                      </p>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                        loan.status === 'paid' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                      }`}>
                        {loan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {editingDateId === loan.id ? (
                        <div className="flex items-center gap-2">
                          <input 
                            type="date" 
                            value={tempDate} 
                            onChange={e => setTempDate(e.target.value)}
                            className="text-sm border rounded px-1 outline-none focus:ring-1 focus:ring-indigo-500"
                          />
                          <button onClick={() => saveDate(loan.id)} className="text-emerald-600 hover:scale-110"><Save size={16}/></button>
                          <button onClick={() => setEditingDateId(null)} className="text-red-400 hover:scale-110"><X size={16}/></button>
                        </div>
                      ) : (
                        <div className="group flex items-center gap-2">
                          <p className={`text-sm ${
                            loan.status === 'pending' && new Date(loan.dueDate) < new Date() 
                              ? 'text-red-500 font-bold' 
                              : 'text-slate-600'
                          }`}>
                            {new Date(loan.dueDate).toLocaleDateString()}
                          </p>
                          <button 
                            onClick={() => startEditingDate(loan)}
                            className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-indigo-600 transition-opacity"
                            title="Change Date"
                          >
                            <Calendar size={14} />
                          </button>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button 
                          onClick={() => onTogglePaid(loan.id)}
                          className={`p-2 rounded-lg transition-all ${
                            loan.status === 'paid' ? 'text-amber-600 hover:bg-amber-50' : 'text-emerald-600 hover:bg-emerald-50'
                          }`}
                          title={loan.status === 'paid' ? "Unmark / Revert to Pending" : "Mark as Settled"}
                        >
                          {loan.status === 'paid' ? <RotateCcw size={18} /> : <CheckCircle2 size={18} />}
                        </button>

                        {loan.status === 'pending' && (
                          <button 
                            onClick={() => handleReminder(loan)}
                            className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                            title="Send Reminder"
                          >
                            <MessageCircle size={18} />
                          </button>
                        )}
                        
                        <button 
                          onClick={() => onDelete(loan.id)}
                          className="p-2 text-slate-300 hover:bg-red-50 hover:text-red-500 rounded-lg transition-all"
                          title="Delete Entry"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CustomerList;
