import type {
  AppData,
  ExpenseCategory,
  FontSettings,
  PaymentMethod,
  ProductCategory,
  StoreInfo,
} from './types';

export const STORAGE_KEY = 'amoura_bloome_data_v1';
export const LOGO_STORAGE_KEY = 'amoura_bloome_custom_logo';
export const FONT_STORAGE_KEY = 'amoura_bloome_fonts';
export const STORE_STORAGE_KEY = 'amoura_bloome_store_info';
export const AUTH_KEY = 'amoura_bloome_auth';

export const DEFAULT_USER = 'admin';
export const DEFAULT_PASS = 'amoura123';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Buket Bunga',
  'Rangkaian Vas',
  'Dekorasi',
  'Hamper & Gift',
  'Jasa',
];

export const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Transfer', 'E-Wallet'];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Biaya Operasional',
  'Pembelian Bahan / Stok',
  'Biaya Lainnya',
];

export const HEADING_FONTS = [
  { value: 'Playfair Display', label: 'Playfair Display (Elegan Serif - Default)' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond (Klasik & Feminin)' },
  { value: 'Lora', label: 'Lora (Hangat & Modern Serif)' },
  { value: 'Merriweather', label: 'Merriweather (Tegas & Profesional)' },
  { value: 'DM Serif Display', label: 'DM Serif Display (Editorial Premium)' },
  { value: 'Cinzel', label: 'Cinzel (Mewah & Minimalis)' },
];

export const BODY_FONTS = [
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans (Modern - Default)' },
  { value: 'Inter', label: 'Inter (Bersih & Tajam)' },
  { value: 'Poppins', label: 'Poppins (Bulat & Ramah)' },
  { value: 'Nunito', label: 'Nunito (Lembut & Feminin)' },
  { value: 'DM Sans', label: 'DM Sans (Geometris Minimalis)' },
  { value: 'Lato', label: 'Lato (Ringan & Mudah Dibaca)' },
];

export const DEFAULT_FONTS: FontSettings = {
  heading: 'Playfair Display',
  body: 'Plus Jakarta Sans',
};

export const DEFAULT_STORE_INFO: StoreInfo = {
  name: 'amoura.bloome',
  wa: '0812-3456-7890',
  address: 'Studio Floral Amoura Bloome, Indonesia',
  footer: 'Terima kasih telah mempercayakan momen istimewa Anda kepada amoura.bloome.',
};

export const DEFAULT_LOGO_DATA_URL =
  '/assets/aistudio/LOGO_AMOURA_BLOOME_2_a3f4242d.png';

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysAgoISO(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() - days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createDefaultData(): AppData {
  return {
    products: [
      {
        id: 'p1',
        name: 'Rose Blush Hand Bouquet',
        category: 'Buket Bunga',
        desc: 'Rangkaian 10 tangkai mawar pastel dengan kertas wrapping premium.',
        cost: 120000,
        price: 250000,
        status: 'Aktif',
        image: '',
      },
      {
        id: 'p2',
        name: 'Minimalist Ceramic Vase Arrangement',
        category: 'Rangkaian Vas',
        desc: 'Bunga segar musiman dalam vas keramik warna cream elegan.',
        cost: 180000,
        price: 380000,
        status: 'Aktif',
        image: '',
      },
      {
        id: 'p3',
        name: 'Bridal Floral Decoration',
        category: 'Dekorasi',
        desc: 'Paket dekorasi meja akad dan hand bouquet pengantin.',
        cost: 650000,
        price: 1500000,
        status: 'Aktif',
        image: '',
      },
      {
        id: 'p4',
        name: 'Amoura Signature Gift Box',
        category: 'Hamper & Gift',
        desc: 'Kotak hadiah berisi bunga kering, lilin aromaterapi, dan kartu ucapan.',
        cost: 150000,
        price: 320000,
        status: 'Aktif',
        image: '',
      },
    ],
    transactions: [
      {
        id: 't1',
        date: getTodayISO(),
        customer: 'Clara',
        productId: 'p1',
        productName: 'Rose Blush Hand Bouquet',
        qty: 2,
        unitPrice: 250000,
        unitCost: 120000,
        discount: 20000,
        total: 480000,
        method: 'Transfer',
        status: 'Lunas',
      },
      {
        id: 't2',
        date: getDaysAgoISO(2),
        customer: 'Salsabila',
        productId: 'p2',
        productName: 'Minimalist Ceramic Vase Arrangement',
        qty: 1,
        unitPrice: 380000,
        unitCost: 180000,
        discount: 0,
        total: 380000,
        method: 'E-Wallet',
        status: 'Lunas',
      },
      {
        id: 't3',
        date: getDaysAgoISO(5),
        customer: 'Dinda',
        productId: 'p4',
        productName: 'Amoura Signature Gift Box',
        qty: 1,
        unitPrice: 320000,
        unitCost: 150000,
        discount: 0,
        total: 320000,
        method: 'Cash',
        status: 'Belum Lunas',
      },
    ],
    expenses: [
      {
        id: 'e1',
        date: getTodayISO(),
        category: 'Pembelian Bahan / Stok',
        desc: 'Pembelian bunga segar mawar & baby breath mingguan',
        amount: 250000,
      },
      {
        id: 'e2',
        date: getDaysAgoISO(4),
        category: 'Biaya Operasional',
        desc: 'Pita satin, kertas wrapping, dan kartu ucapan',
        amount: 95000,
      },
    ],
  };
}

export function formatRp(num: number): string {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

export function getInvoiceNumber(txDate: string, txId: string): string {
  return 'INV-AB-' + txDate.replace(/-/g, '') + '-' + txId.slice(-3).toUpperCase();
}
