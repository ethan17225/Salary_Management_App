'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { moneyFormatter, type Currency, type Money } from '@/lib/utils';

const CurrencyContext = createContext<Currency>('CAD');

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: Currency;
  children: ReactNode;
}) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): Currency {
  return useContext(CurrencyContext);
}

export function useMoney(): Money {
  return moneyFormatter(useContext(CurrencyContext));
}
