import {
  AUTH_KEY,
  createDefaultData,
  DEFAULT_FONTS,
  DEFAULT_LOGO_DATA_URL,
  DEFAULT_STORE_INFO,
  FONT_STORAGE_KEY,
  LOGO_STORAGE_KEY,
  STORAGE_KEY,
  STORE_STORAGE_KEY,
} from './constants';
import type { AppData, FontSettings, StoreInfo } from './types';

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultData();
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      products: Array.isArray(parsed.products) ? parsed.products : createDefaultData().products,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    };
  } catch {
    return createDefaultData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadLogo(): string {
  try {
    return localStorage.getItem(LOGO_STORAGE_KEY) || DEFAULT_LOGO_DATA_URL;
  } catch {
    return DEFAULT_LOGO_DATA_URL;
  }
}

export function saveLogo(dataUrl: string): boolean {
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, dataUrl);
    return true;
  } catch {
    return false;
  }
}

export function clearLogo(): void {
  try {
    localStorage.removeItem(LOGO_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadFonts(): FontSettings {
  try {
    const raw = localStorage.getItem(FONT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_FONTS };
    const parsed = JSON.parse(raw) as Partial<FontSettings>;
    return {
      heading: parsed.heading || DEFAULT_FONTS.heading,
      body: parsed.body || DEFAULT_FONTS.body,
    };
  } catch {
    return { ...DEFAULT_FONTS };
  }
}

export function saveFonts(fonts: FontSettings): void {
  try {
    localStorage.setItem(FONT_STORAGE_KEY, JSON.stringify(fonts));
  } catch {
    // ignore
  }
}

export function clearFonts(): void {
  try {
    localStorage.removeItem(FONT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadStoreInfo(): StoreInfo {
  try {
    const raw = localStorage.getItem(STORE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE_INFO };
    const parsed = JSON.parse(raw) as Partial<StoreInfo>;
    const merged = { ...DEFAULT_STORE_INFO, ...parsed };
    if (merged.name === 'amoura.bloome') {
      merged.name = 'amoura.bloomé';
    }
    if (
      merged.footer ===
      'Terima kasih telah mempercayakan momen istimewa Anda kepada amoura.bloome.'
    ) {
      merged.footer = DEFAULT_STORE_INFO.footer;
    }
    return merged;
  } catch {
    return { ...DEFAULT_STORE_INFO };
  }
}

export function saveStoreInfo(info: StoreInfo): void {
  try {
    localStorage.setItem(STORE_STORAGE_KEY, JSON.stringify(info));
  } catch {
    // ignore
  }
}

export function loadAuth(): boolean {
  try {
    return localStorage.getItem(AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAuth(isLoggedIn: boolean): void {
  try {
    if (isLoggedIn) {
      localStorage.setItem(AUTH_KEY, 'true');
    } else {
      localStorage.removeItem(AUTH_KEY);
    }
  } catch {
    // ignore
  }
}
