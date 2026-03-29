
export interface Customer {
  id: string;
  name: string;
  shopName: string;
  phoneNumber: string;
  address: string;
  createdAt: string;
}

export interface LoanEntry {
  id: string;
  customerName: string;
  phoneNumber: string;
  item: string;
  amount: number;
  date: string;
  dueDate: string;
  status: 'pending' | 'paid';
}

export interface BusinessStats {
  totalOutstanding: number;
  totalCollected: number;
  pendingCount: number;
  dueTodayCount: number;
}

export interface DailyStats {
  date: string;
  collected: number;
  given: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export type ProductCategory = 'Food' | 'Electrical' | 'Kitchen' | 'First Aid' | 'Other';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  quantity: number;
  brand: string;
  lastUpdated: string;
}

export interface ProductDemand {
  id: string;
  customerName: string;
  customerPhone: string;
  productName: string;
  dateRequested: string;
  status: 'pending' | 'fulfilled';
}
