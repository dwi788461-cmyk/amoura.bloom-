export type ProductCategory =
  | 'Buket Bunga'
  | 'Rangkaian Vas'
  | 'Dekorasi'
  | 'Hamper & Gift'
  | 'Jasa';

export type ProductStatus = 'Aktif' | 'Tidak Aktif';

export type PaymentMethod = 'Cash' | 'Transfer' | 'E-Wallet';

export type PaymentStatus = 'Lunas' | 'Belum Lunas';

export type ExpenseCategory =
  | 'Biaya Operasional'
  | 'Pembelian Bahan / Stok'
  | 'Biaya Lainnya';

export type TabId = 'dashboard' | 'products' | 'transactions' | 'reports' | 'settings';

export type ReportSubTab = 'profit' | 'income' | 'expense';

export type PeriodFilter = 'all' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  desc: string;
  cost: number;
  price: number;
  status: ProductStatus;
  image: string;
}

export interface Transaction {
  id: string;
  date: string;
  customer: string;
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
  unitCost: number;
  discount: number;
  total: number;
  method: PaymentMethod;
  status: PaymentStatus;
}

export interface Expense {
  id: string;
  date: string;
  category: ExpenseCategory;
  desc: string;
  amount: number;
}

export interface AppData {
  products: Product[];
  transactions: Transaction[];
  expenses: Expense[];
}

export interface StoreInfo {
  name: string;
  wa: string;
  address: string;
  footer: string;
}

export interface FontSettings {
  heading: string;
  body: string;
}

export interface ToastItem {
  id: number;
  message: string;
  type: 'success' | 'error';
}
