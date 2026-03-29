
import React, { useState } from 'react';
import { Coins, Check } from 'lucide-react';

interface CurrencySelectorProps {
  onSelect: (currency: string) => void;
}

const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
];

const CurrencySelector: React.FC<CurrencySelectorProps> = ({ onSelect }) => {
  const [selected, setSelected] = useState('₹');

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-md p-8 shadow-2xl border border-slate-100 dark:border-slate-700 animate-in fade-in zoom-in duration-300 relative">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-4">
            <Coins size={32} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Select Your Currency</h2>
          <p className="text-slate-500 dark:text-slate-400">Choose the currency you use for your business. Double tap to confirm.</p>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-8">
          {CURRENCIES.map((c) => (
            <button
              key={c.code}
              onClick={() => setSelected(c.symbol)}
              onDoubleClick={() => onSelect(c.symbol)}
              className={`flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                selected === c.symbol
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 dark:border-indigo-500'
                  : 'border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 w-8">{c.symbol}</span>
                <div className="text-left">
                  <p className="font-bold text-slate-800 dark:text-white">{c.code}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{c.name}</p>
                </div>
              </div>
              {selected === c.symbol && (
                <div className="w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                  <Check size={14} />
                </div>
              )}
            </button>
          ))}
        </div>

        <button
          onClick={() => onSelect(selected)}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold shadow-lg shadow-indigo-200 dark:shadow-none transition-all active:scale-95"
        >
          Confirm Currency
        </button>
      </div>
    </div>
  );
};

export default CurrencySelector;
