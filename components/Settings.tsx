
import React, { useState, useEffect } from 'react';
import { 
  Moon, 
  Sun, 
  Monitor, 
  Globe, 
  Smartphone, 
  ChevronRight,
  Info,
  Check,
  Coins
} from 'lucide-react';

interface SettingsProps {
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void;
  currentTheme: 'light' | 'dark' | 'system';
  onLanguageChange: (lang: string) => void;
  currentLanguage: string;
  currentCurrency: string;
  onCurrencyChange: (currency: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  onThemeChange, 
  currentTheme, 
  onLanguageChange, 
  currentLanguage,
  currentCurrency,
  onCurrencyChange
}) => {
  const [showFeatures, setShowFeatures] = useState(false);

  const currencies = [
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
    { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  ];

  const languages = [
    'English', 'Hindi', 'Japanese', 'Spanish', 'French', 
    'German', 'Chinese', 'Arabic', 'Russian', 'Portuguese'
  ];

  const features = [
    { title: 'Digital Ledger', description: 'Record all credit transactions digitally with ease.' },
    { title: 'Customer Directory', description: 'Maintain a database of your regular customers.' },
    { title: 'AI Assistant', description: 'Ask questions about your business and get insights.' },
    { title: 'Writing Pad', description: 'Write naturally and convert to digital records automatically.' },
    { title: 'Reports & Analytics', description: 'Visualize your business growth and outstanding payments.' },
    { title: 'WhatsApp Reminders', description: 'Send automated payment reminders to customers.' }
  ];

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Settings</h2>
        <p className="text-slate-500 dark:text-slate-400">Configure your application preferences.</p>
      </div>

      {/* Theme Selection */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Sun size={20} className="text-indigo-600" />
          Appearance
        </h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { id: 'light', label: 'Light', icon: Sun },
            { id: 'dark', label: 'Dark', icon: Moon },
            { id: 'system', label: 'System', icon: Monitor },
          ].map((theme) => (
            <button
              key={theme.id}
              onClick={() => onThemeChange(theme.id as any)}
              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                currentTheme === theme.id 
                  ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400' 
                  : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 text-slate-600 dark:text-slate-400'
              }`}
            >
              <theme.icon size={24} />
              <span className="text-sm font-medium">{theme.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Language Selection */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <Globe size={20} className="text-indigo-600" />
          Language
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => onLanguageChange(lang)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                currentLanguage === lang 
                  ? 'bg-indigo-600 text-white border-indigo-600' 
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </section>

      {/* Currency Selection */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-xl flex items-center justify-center">
            <Coins size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Business Currency</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select the currency for your ledger entries.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {currencies.map((c) => (
            <button
              key={c.code}
              onClick={() => onCurrencyChange(c.symbol)}
              className={`px-3 py-3 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-1 ${
                currentCurrency === c.symbol 
                  ? 'bg-amber-600 text-white border-amber-600 shadow-lg shadow-amber-200 dark:shadow-none' 
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="text-lg">{c.symbol}</span>
              <span>{c.code}</span>
            </button>
          ))}
        </div>
      </section>

      {/* App Features Button */}
      <section className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
        <button 
          onClick={() => setShowFeatures(!showFeatures)}
          className="w-full flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
              <Smartphone size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">App Features</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Learn how to use Smart Dukaan step by step.</p>
            </div>
          </div>
          <ChevronRight className={`text-slate-400 transition-transform ${showFeatures ? 'rotate-90' : ''}`} />
        </button>

        {showFeatures && (
          <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
              <h4 className="font-bold text-indigo-900 dark:text-indigo-300 mb-2 flex items-center gap-2">
                <Info size={16} />
                Step by Step Guide
              </h4>
              <ol className="space-y-3 text-sm text-indigo-800 dark:text-indigo-200">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-200 dark:bg-indigo-800 rounded-full flex items-center justify-center font-bold text-xs">1</span>
                  <span>Add your regular customers in the <b>Directory</b> tab to save their details.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-200 dark:bg-indigo-800 rounded-full flex items-center justify-center font-bold text-xs">2</span>
                  <span>Use <b>Add Credit</b> to record a new transaction. You can select an existing customer or type a new name.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-200 dark:bg-indigo-800 rounded-full flex items-center justify-center font-bold text-xs">3</span>
                  <span>Monitor your <b>Dashboard</b> for total outstanding and due payments today.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-200 dark:bg-indigo-800 rounded-full flex items-center justify-center font-bold text-xs">4</span>
                  <span>Send reminders via WhatsApp directly from the <b>Ledger</b> tab.</span>
                </li>
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-indigo-200 dark:bg-indigo-800 rounded-full flex items-center justify-center font-bold text-xs">5</span>
                  <span>Try the <b>Writing Pad</b> to quickly jot down entries and let AI handle the data entry.</span>
                </li>
              </ol>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {features.map((feature, i) => (
                <div key={i} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <h5 className="font-bold text-slate-800 dark:text-white mb-1 flex items-center gap-2">
                    <Check size={14} className="text-emerald-500" />
                    {feature.title}
                  </h5>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="text-center pt-4">
        <p className="text-xs text-slate-400 dark:text-slate-500">Smart Dukaan v1.2.0 • Made for Shopkeepers</p>
      </div>
    </div>
  );
};

export default Settings;
