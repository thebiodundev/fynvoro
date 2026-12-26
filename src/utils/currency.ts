import type { CurrencyCode } from '../types/invoice';

export interface CurrencyConfig {
  code: CurrencyCode;
  name: string;
  symbol: string;
  locale: string;
  decimals: number;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', locale: 'en-US', decimals: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', locale: 'en-IE', decimals: 2 },
  { code: 'GBP', name: 'British Pound', symbol: '£', locale: 'en-GB', decimals: 2 },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', locale: 'en-NG', decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', locale: 'en-US', decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', locale: 'en-US', decimals: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', locale: 'de-CH', decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', locale: 'en-US', decimals: 0 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', locale: 'en-IN', decimals: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', locale: 'sv-SE', decimals: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', locale: 'en-US', decimals: 2 },
];

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCIES.find((currency) => currency.code === code) ?? CURRENCIES[0];
}

export function formatCurrency(amount: number, code: CurrencyCode): string {
  const config = getCurrencyConfig(code);
  const safeAmount = Number.isFinite(amount) ? (Math.abs(amount) < 1e-9 ? 0 : amount) : 0;

  // Use explicit S$ prefix for SGD so it stays visually distinct from USD ($)
  if (config.code === 'SGD') {
    const formattedNumber = new Intl.NumberFormat('en-SG', {
      minimumFractionDigits: config.decimals,
      maximumFractionDigits: config.decimals,
    }).format(safeAmount);
    return safeAmount < 0 ? `-S$${formattedNumber.replace('-', '')}` : `S$${formattedNumber}`;
  }

  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: config.decimals,
    maximumFractionDigits: config.decimals,
  }).format(safeAmount);
}

export function formatNumber(value: number, maxDecimals = 2): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(safeValue);
}
