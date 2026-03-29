import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  AlertCircle, 
  CheckCircle2, 
  MessageCircle, 
  Trash2,
  Bell,
  ShoppingCart,
  Tag,
  Layers,
  User
} from 'lucide-react';
import { Product, ProductDemand, ProductCategory } from '../types';
import { useTranslation } from '../src/translations';

interface InventoryProps {
  products: Product[];
  demands: ProductDemand[];
  language: string;
  currencySymbol: string;
  onAddProduct: (product: Omit<Product, 'id' | 'lastUpdated'>) => void;
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onDeleteProduct: (id: string) => void;
  onAddDemand: (demand: Omit<ProductDemand, 'id' | 'dateRequested' | 'status'>) => void;
  onDeleteDemand: (id: string) => void;
  onFulfillDemand: (id: string) => void;
}

const CATEGORIES: ProductCategory[] = ['Food', 'Electrical', 'Kitchen', 'First Aid', 'Other'];

const Inventory: React.FC<InventoryProps> = ({ 
  products, 
  demands, 
  language,
  currencySymbol,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddDemand,
  onDeleteDemand,
  onFulfillDemand
}) => {
  const { t } = useTranslation(language);
  const [activeSubTab, setActiveSubTab] = useState<'stock' | 'demands'>('stock');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showAddDemand, setShowAddDemand] = useState(false);
  const [search, setSearch] = useState('');
  
  // Product Form State
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Food' as ProductCategory,
    quantity: 0,
    brand: ''
  });

  // Demand Form State
  const [newDemand, setNewDemand] = useState({
    customerName: '',
    customerPhone: '',
    productName: ''
  });

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.brand.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const filteredDemands = useMemo(() => {
    return demands.filter(d => 
      d.customerName.toLowerCase().includes(search.toLowerCase()) || 
      d.productName.toLowerCase().includes(search.toLowerCase())
    );
  }, [demands, search]);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    onAddProduct(newProduct);
    setNewProduct({ name: '', category: 'Food', quantity: 0, brand: '' });
    setShowAddProduct(false);
  };

  const handleAddDemand = (e: React.FormEvent) => {
    e.preventDefault();
    onAddDemand(newDemand);
    setNewDemand({ customerName: '', customerPhone: '', productName: '' });
    setShowAddDemand(false);
  };

  const sendNotification = (demand: ProductDemand) => {
    const message = language === 'Hindi' 
      ? `नमस्ते ${demand.customerName}, आपकी मांग की गई वस्तु "${demand.productName}" अब हमारी दुकान पर उपलब्ध है। कृपया पधारें!`
      : `Namaste ${demand.customerName}, the product you requested "${demand.productName}" is now available at our shop. Please visit us!`;
    
    window.open(`https://wa.me/${demand.customerPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Inventory & Demands</h2>
          <p className="text-slate-500">Manage stock and track customer requests.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveSubTab('stock')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeSubTab === 'stock' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            Current Stock
          </button>
          <button 
            onClick={() => setActiveSubTab('demands')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeSubTab === 'demands' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            Customer Demands
          </button>
        </div>
      </div>

      {/* Search & Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder={activeSubTab === 'stock' ? "Search products..." : "Search demands..."}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        {activeSubTab === 'stock' ? (
          <button 
            onClick={() => setShowAddProduct(true)}
            className="flex items-center justify-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all font-medium"
          >
            <Plus size={20} />
            Add Product
          </button>
        ) : (
          <button 
            onClick={() => setShowAddDemand(true)}
            className="flex items-center justify-center gap-2 px-6 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-all font-medium"
          >
            <Bell size={20} />
            Record Demand
          </button>
        )}
      </div>

      {/* Stock Table */}
      {activeSubTab === 'stock' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Brand</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map(product => (
                  <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                          <ShoppingCart size={20} />
                        </div>
                        <span className="font-semibold text-slate-700">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                        {product.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{product.brand}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`font-bold ${product.quantity <= 5 ? 'text-red-500' : 'text-slate-700'}`}>
                          {product.quantity}
                        </span>
                        {product.quantity <= 5 && <AlertCircle size={14} className="text-red-500" />}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => onUpdateProduct(product.id, { quantity: product.quantity + 1 })}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        >
                          <Plus size={18} />
                        </button>
                        <button 
                          onClick={() => onDeleteProduct(product.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No products found. Add your first item!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Demands Table */}
      {activeSubTab === 'demands' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Product Requested</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDemands.map(demand => (
                  <tr key={demand.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-semibold text-slate-700">{demand.customerName}</span>
                        <span className="text-xs text-slate-500">{demand.customerPhone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-700 font-medium">
                        <Tag size={16} className="text-amber-500" />
                        {demand.productName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">
                      {new Date(demand.dateRequested).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {demand.status === 'fulfilled' ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
                          <CheckCircle2 size={12} />
                          Fulfilled
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold flex items-center gap-1 w-fit">
                          <AlertCircle size={12} />
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {demand.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => {
                                onFulfillDemand(demand.id);
                                sendNotification(demand);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all text-xs font-bold"
                            >
                              <MessageCircle size={14} />
                              Notify & Fulfill
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => onDeleteDemand(demand.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredDemands.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No customer demands recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Add New Product</h3>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Product Name</label>
                <input 
                  required
                  type="text"
                  value={newProduct.name}
                  onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Basmati Rice"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Category</label>
                  <select 
                    value={newProduct.category}
                    onChange={e => setNewProduct({...newProduct, category: e.target.value as ProductCategory})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Quantity</label>
                  <input 
                    required
                    type="number"
                    value={newProduct.quantity}
                    onChange={e => setNewProduct({...newProduct, quantity: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Brand Name</label>
                <input 
                  required
                  type="text"
                  value={newProduct.brand}
                  onChange={e => setNewProduct({...newProduct, brand: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="e.g. Tata, Amul"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Demand Modal */}
      {showAddDemand && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">Record Customer Demand</h3>
            <form onSubmit={handleAddDemand} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Customer Name</label>
                <input 
                  required
                  type="text"
                  value={newDemand.customerName}
                  onChange={e => setNewDemand({...newDemand, customerName: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Phone Number</label>
                <input 
                  required
                  type="tel"
                  value={newDemand.customerPhone}
                  onChange={e => setNewDemand({...newDemand, customerPhone: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="WhatsApp number"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Product Requested</label>
                <input 
                  required
                  type="text"
                  value={newDemand.productName}
                  onChange={e => setNewDemand({...newDemand, productName: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="What are they looking for?"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddDemand(false)}
                  className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-6 py-3 bg-amber-600 text-white rounded-xl font-bold hover:bg-amber-700 transition-all shadow-lg shadow-amber-200"
                >
                  Save Demand
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
