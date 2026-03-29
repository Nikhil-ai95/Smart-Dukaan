
import React, { useState, useRef } from 'react';
import { Mic, MicOff, Save, Calendar, User, ShoppingBag, Phone, Sparkles, Loader2, Check, Search } from 'lucide-react';
import { parseVoiceInput } from '../services/geminiService';
import { Customer } from '../types';
import { useTranslation } from '../src/translations';

interface LoanFormProps {
  customers: Customer[];
  language: string;
  currencySymbol: string;
  onSubmit: (entry: { 
    customerName: string; 
    phoneNumber: string;
    item: string; 
    amount: number; 
    date: string; 
    dueDate: string; 
  }) => void;
}

const LoanForm: React.FC<LoanFormProps> = ({ onSubmit, customers, language, currencySymbol }) => {
  const { t } = useTranslation(language);
  const phoneLength = t('phoneLength');

  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    item: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(formData.customerName.toLowerCase()) ||
    c.phoneNumber.includes(formData.customerName)
  );

  const selectCustomer = (customer: Customer) => {
    setFormData({
      ...formData,
      customerName: customer.name,
      phoneNumber: customer.phoneNumber
    });
    setShowCustomerDropdown(false);
  };

  const startVoiceCapture = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser. Please use Chrome or Safari.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'Hindi' ? 'hi-IN' : 'en-US'; // Basic support for now
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsListening(true);
      setShowSuccess(false);
    };
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setIsProcessing(true);
      try {
        const parsed = await parseVoiceInput(transcript);
        if (parsed) {
          setFormData(prev => ({
            ...prev,
            customerName: parsed.customerName || prev.customerName,
            amount: parsed.amount !== undefined ? parsed.amount.toString() : prev.amount,
            item: parsed.item || prev.item,
            dueDate: parsed.dueDate || prev.dueDate
          }));
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 3000);
        }
      } catch (e) {
        console.error("AI processing failed", e);
      } finally {
        setIsProcessing(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };

    recognition.start();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.amount || !formData.item) {
      alert("Please fill in basic details (Name, Amount, Item)");
      return;
    }
    if (formData.phoneNumber && formData.phoneNumber.length !== phoneLength) {
      alert(`Phone number must be ${phoneLength} digits for the selected language/region.`);
      return;
    }
    onSubmit({
      ...formData,
      amount: Number(formData.amount)
    });
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{t('addCredit')}</h2>
        <p className="text-slate-500 dark:text-slate-400">Add a new customer loan to your digital ledger.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        {/* Voice Command Section */}
        <div className="bg-indigo-50 dark:bg-indigo-900/20 p-6 border-b border-indigo-100 dark:border-indigo-900/30">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold">
              <Sparkles size={20} />
              <span>AI Smart Entry</span>
            </div>
            <div className="flex items-center gap-2 h-6">
              {isProcessing && (
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-sm animate-pulse">
                  <Loader2 className="animate-spin" size={16} />
                  Processing...
                </div>
              )}
              {showSuccess && (
                <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
                  <Check size={16} />
                  Details Captured!
                </div>
              )}
            </div>
          </div>
          <p className="text-indigo-800 dark:text-indigo-200 text-sm mb-4">
            Just say it like: <span className="italic font-medium text-indigo-900 dark:text-indigo-100">"Rahul ko paanch sau rupaye ka aata diya"</span>
          </p>
          <button
            type="button"
            onClick={startVoiceCapture}
            disabled={isProcessing}
            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 font-bold transition-all shadow-sm ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse ring-4 ring-red-100 dark:ring-red-900/30' 
                : 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-2 border-indigo-200 dark:border-indigo-900/50 hover:border-indigo-400 dark:hover:border-indigo-700 active:scale-95'
            } disabled:opacity-50`}
          >
            {isListening ? <MicOff /> : <Mic />}
            {isListening ? 'Listening...' : 'Tap to Speak'}
          </button>
        </div>

        {/* Form Section */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                <span className="flex items-center gap-2"><User size={16} /> Customer Name</span>
                {customers.length > 0 && (
                  <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-tighter">Existing Customer?</span>
                )}
              </label>
              <input
                type="text"
                value={formData.customerName}
                onChange={e => {
                  setFormData({ ...formData, customerName: e.target.value });
                  setShowCustomerDropdown(true);
                }}
                onFocus={() => setShowCustomerDropdown(true)}
                placeholder="e.g. Ramesh Bhai"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all dark:text-white"
                required
              />
              {showCustomerDropdown && formData.customerName && filteredCustomers.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto">
                  {filteredCustomers.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectCustomer(c)}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between border-b border-slate-50 dark:border-slate-700 last:border-0"
                    >
                      <div>
                        <p className="font-bold text-slate-800 dark:text-white text-sm">{c.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{c.phoneNumber}</p>
                      </div>
                      <Search size={14} className="text-slate-300 dark:text-slate-600" />
                    </button>
                  ))}
                </div>
              )}
              {showCustomerDropdown && (
                <div 
                  className="fixed inset-0 z-0" 
                  onClick={() => setShowCustomerDropdown(false)}
                />
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Phone size={16} /> Phone Number
              </label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= phoneLength) {
                    setFormData({ ...formData, phoneNumber: val });
                  }
                }}
                placeholder={`${phoneLength} digit mobile`}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <ShoppingBag size={16} /> Item Description
              </label>
              <input
                type="text"
                value={formData.item}
                onChange={e => setFormData({ ...formData, item: e.target.value })}
                placeholder="e.g. Rice, Sugar, Oil"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all dark:text-white"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <span className="font-bold">{currencySymbol}</span> Amount
              </label>
              <input
                type="number"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all font-bold text-indigo-600 dark:text-indigo-400"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Calendar size={16} /> Billing Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all dark:text-white"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Calendar size={16} className="text-amber-500" /> Due Date
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-600 outline-none transition-all border-amber-100 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-900/10 dark:text-white"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-[0.98]"
            >
              <Save size={20} />
              Save to Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoanForm;
