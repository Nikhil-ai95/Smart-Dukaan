
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  PlusCircle, 
  TrendingUp,
  CreditCard,
  Menu,
  X,
  Settings as SettingsIcon,
  PenTool,
  Package
} from 'lucide-react';
import { LoanEntry, Customer, Product, ProductDemand } from './types';
import Dashboard from './components/Dashboard';
import LoanForm from './components/LoanForm';
import CustomerList from './components/CustomerList';
import CustomerManagement from './components/CustomerManagement';
import Reports from './components/Reports';
import AIAssistant from './components/AIAssistant';
import ConfirmationModal from './components/ConfirmationModal';
import Settings from './components/Settings';
import WritingPad from './components/WritingPad';
import Inventory from './components/Inventory';
import { useTranslation } from './src/translations';

const STORAGE_KEY = 'smart_dukaan_ledger';
const CUSTOMERS_KEY = 'smart_dukaan_customers';
const PRODUCTS_KEY = 'smart_dukaan_products';
const DEMANDS_KEY = 'smart_dukaan_demands';
const THEME_KEY = 'smart_dukaan_theme';
const LANG_KEY = 'smart_dukaan_lang';

const App: React.FC = () => {
  const [loans, setLoans] = useState<LoanEntry[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [demands, setDemands] = useState<ProductDemand[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger' | 'customers' | 'add' | 'reports' | 'writing-pad' | 'settings' | 'inventory'>('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [language, setLanguage] = useState('English');
  const { t } = useTranslation(language);

  // Load data
  useEffect(() => {
    const savedLoans = localStorage.getItem(STORAGE_KEY);
    const savedCustomers = localStorage.getItem(CUSTOMERS_KEY);
    const savedProducts = localStorage.getItem(PRODUCTS_KEY);
    const savedDemands = localStorage.getItem(DEMANDS_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY) as 'light' | 'dark' | 'system' | null;
    const savedLang = localStorage.getItem(LANG_KEY);
    
    if (savedLoans) {
      try {
        setLoans(JSON.parse(savedLoans));
      } catch (e) {
        console.error("Failed to parse loans storage", e);
      }
    }
    
    if (savedCustomers) {
      try {
        setCustomers(JSON.parse(savedCustomers));
      } catch (e) {
        console.error("Failed to parse customers storage", e);
      }
    }

    if (savedProducts) {
      try {
        setProducts(JSON.parse(savedProducts));
      } catch (e) {
        console.error("Failed to parse products storage", e);
      }
    }

    if (savedDemands) {
      try {
        setDemands(JSON.parse(savedDemands));
      } catch (e) {
        console.error("Failed to parse demands storage", e);
      }
    }

    if (savedTheme) {
      setTheme(savedTheme);
    }

    if (savedLang) {
      setLanguage(savedLang);
    }
  }, []);

  // Theme Logic
  useEffect(() => {
    const root = window.document.documentElement;
    const applyTheme = (t: 'light' | 'dark' | 'system') => {
      root.classList.remove('light', 'dark');
      if (t === 'system') {
        const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        root.classList.add(systemTheme);
      } else {
        root.classList.add(t);
      }
    };
    applyTheme(theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  // Language Persistence
  useEffect(() => {
    localStorage.setItem(LANG_KEY, language);
  }, [language]);

  // Save data
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(DEMANDS_KEY, JSON.stringify(demands));
  }, [demands]);

  const addLoan = (entry: Omit<LoanEntry, 'id' | 'status'>) => {
    const newLoan: LoanEntry = {
      ...entry,
      id: crypto.randomUUID(),
      status: 'pending'
    };
    setLoans([newLoan, ...loans]);
    setActiveTab('dashboard');
  };

  const toggleLoanStatus = (id: string) => {
    setLoans(loans.map(loan => {
      if (loan.id === id) {
        return { ...loan, status: loan.status === 'paid' ? 'pending' : 'paid' };
      }
      return loan;
    }));
  };

  const updateLoan = (id: string, updates: Partial<LoanEntry>) => {
    setLoans(loans.map(loan => loan.id === id ? { ...loan, ...updates } : loan));
  };

  const deleteLoan = (id: string) => {
    setLoans(loans.filter(loan => loan.id !== id));
    setDeleteConfirmId(null);
  };

  // Customer Management Functions
  const addCustomer = (data: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...data,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    setCustomers([newCustomer, ...customers]);
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(customers.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const deleteCustomer = (id: string) => {
    setCustomers(customers.filter(c => c.id !== id));
  };

  // Inventory Functions
  const addProduct = (data: Omit<Product, 'id' | 'lastUpdated'>) => {
    const newProduct: Product = {
      ...data,
      id: crypto.randomUUID(),
      lastUpdated: new Date().toISOString()
    };
    setProducts([newProduct, ...products]);
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(products.map(p => p.id === id ? { ...p, ...updates, lastUpdated: new Date().toISOString() } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const addDemand = (data: Omit<ProductDemand, 'id' | 'dateRequested' | 'status'>) => {
    const newDemand: ProductDemand = {
      ...data,
      id: crypto.randomUUID(),
      dateRequested: new Date().toISOString(),
      status: 'pending'
    };
    setDemands([newDemand, ...demands]);
  };

  const deleteDemand = (id: string) => {
    setDemands(demands.filter(d => d.id !== id));
  };

  const fulfillDemand = (id: string) => {
    setDemands(demands.map(d => d.id === id ? { ...d, status: 'fulfilled' } : d));
  };

  const navItems = [
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'ledger', label: t('ledger'), icon: CreditCard },
    { id: 'customers', label: t('directory'), icon: Users },
    { id: 'inventory', label: 'Inventory', icon: Package },
    { id: 'add', label: t('addCredit'), icon: PlusCircle },
    { id: 'writing-pad', label: t('writingPad'), icon: PenTool },
    { id: 'reports', label: t('reports'), icon: TrendingUp },
    { id: 'settings', label: t('settings'), icon: SettingsIcon },
  ];

  return (
    <div className="h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors duration-300 overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 bg-indigo-900 dark:bg-slate-900 text-white flex-col h-full border-r border-indigo-800 dark:border-slate-800">
        <div className="p-6 flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="w-10 h-10 bg-indigo-500 rounded-lg flex items-center justify-center">
            <CreditCard className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Smart Dukaan</h1>
        </div>
        <nav className="flex-1 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-indigo-700 text-white shadow-lg' 
                  : 'text-indigo-100 hover:bg-indigo-800'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-indigo-800">
          <p className="text-xs text-indigo-300 px-4">Logged in as Shopkeeper</p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-indigo-900 text-white p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2" onClick={() => setActiveTab('dashboard')}>
          <CreditCard className="text-indigo-400" size={20} />
          <span className="font-bold">Smart Dukaan</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </header>

      {/* Mobile Nav Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-indigo-900 z-40 pt-20 px-6">
          <nav className="space-y-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-lg ${
                  activeTab === item.id ? 'bg-indigo-700' : 'text-indigo-100'
                }`}
              >
                <item.icon size={24} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full overflow-y-auto h-full">
        {activeTab === 'dashboard' && (
          <Dashboard 
            loans={loans} 
            customerCount={customers.length}
            products={products}
            demands={demands}
            onTogglePaid={toggleLoanStatus} 
            onDelete={(id) => setDeleteConfirmId(id)}
            onAddClick={() => setActiveTab('add')}
            onViewLedger={() => setActiveTab('ledger')}
            onManageCustomers={() => setActiveTab('customers')}
            onViewInventory={() => setActiveTab('inventory')}
            language={language}
          />
        )}
        {activeTab === 'ledger' && (
          <CustomerList 
            loans={loans} 
            onTogglePaid={toggleLoanStatus}
            onUpdateLoan={updateLoan}
            onDelete={(id) => setDeleteConfirmId(id)}
            language={language}
          />
        )}
        {activeTab === 'customers' && (
          <CustomerManagement 
            customers={customers}
            onAddCustomer={addCustomer}
            onUpdateCustomer={updateCustomer}
            onDeleteCustomer={deleteCustomer}
          />
        )}
        {activeTab === 'add' && (
          <LoanForm onSubmit={addLoan} customers={customers} language={language} />
        )}
        {activeTab === 'reports' && (
          <Reports loans={loans} language={language} />
        )}
        {activeTab === 'inventory' && (
          <Inventory 
            products={products}
            demands={demands}
            language={language}
            onAddProduct={addProduct}
            onUpdateProduct={updateProduct}
            onDeleteProduct={deleteProduct}
            onAddDemand={addDemand}
            onDeleteDemand={deleteDemand}
            onFulfillDemand={fulfillDemand}
          />
        )}
        {activeTab === 'writing-pad' && (
          <WritingPad onAddEntry={addLoan} language={language} />
        )}
        {activeTab === 'settings' && (
          <Settings 
            currentTheme={theme} 
            onThemeChange={setTheme} 
            currentLanguage={language}
            onLanguageChange={setLanguage}
          />
        )}
      </main>

      {/* AI Assistant */}
      <AIAssistant 
        loans={loans} 
        products={products}
        demands={demands}
        language={language} 
      />

      {/* Confirmation Modal */}
      <ConfirmationModal 
        isOpen={!!deleteConfirmId}
        title="Delete Entry"
        message="Are you sure you want to delete this ledger entry? This action cannot be undone."
        onConfirm={() => deleteConfirmId && deleteLoan(deleteConfirmId)}
        onCancel={() => setDeleteConfirmId(null)}
        requireConfirmationText="delete"
      />

      {/* Floating Action Button (Mobile Only) */}
      <button 
        onClick={() => setActiveTab('add')}
        className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-indigo-700 active:scale-95 transition-all z-30"
      >
        <PlusCircle size={28} />
      </button>
    </div>
  );
};

export default App;
