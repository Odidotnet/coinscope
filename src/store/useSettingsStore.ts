// ============================================================
// CoinScope — Market Settings Store (Zustand)
// Persists user preferences: currency, theme, filters
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MarketFilters, SupportedCurrency } from "@/lib/types";

interface SettingsState {
  currency: SupportedCurrency;
  setCurrency: (currency: SupportedCurrency) => void;
  filters: Omit<MarketFilters, "currency">;
  setFilters: (filters: Partial<Omit<MarketFilters, "currency">>) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: Omit<MarketFilters, "currency"> = {
  page: 1,
  perPage: 50,
  sortField: "market_cap_rank",
  sortDirection: "asc",
  category: undefined,
  search: undefined,
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      currency: "usd",
      setCurrency: (currency) => set({ currency }),

      filters: DEFAULT_FILTERS,
      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
        })),
      resetFilters: () => set({ filters: DEFAULT_FILTERS }),
    }),
    {
      name: "coinscope-settings",
      // Only persist currency (filters reset on page refresh)
      partialize: (state) => ({ currency: state.currency }),
    }
  )
);
