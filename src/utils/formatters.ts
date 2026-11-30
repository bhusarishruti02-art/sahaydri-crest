import type { ListingType } from '../types/realEstate';

export function formatPrice(amount: number, listingType: ListingType = 'buy', currency = 'INR'): string {
  // Base stored prices are in INR
  if (currency === 'INR') {
    const suffix = listingType === 'rent' ? ' / mo' : '';
    if (listingType === 'buy') {
      if (amount >= 10000000) {
        return `₹${(amount / 10000000).toFixed(2)} Cr`;
      }
      if (amount >= 100000) {
        return `₹${(amount / 100000).toFixed(1)} L`;
      }
    }
    const formattedInr = new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
    }).format(Math.round(amount));
    return `₹${formattedInr}${suffix}`;
  }

  const ratesFromInr: Record<string, number> = {
    USD: 1 / 84,
    EUR: 1 / 91,
    AED: 1 / 22.8,
  };
  const symbols: Record<string, string> = {
    USD: '$',
    EUR: '€',
    AED: 'AED ',
  };

  const converted = Math.round(amount * (ratesFromInr[currency] || 1 / 84));
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(converted);
  const suffix = listingType === 'rent' ? ' / mo' : '';
  return `${symbols[currency] || '$'}${formatted}${suffix}`;
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-IN').format(value);
}

export function buildWhatsAppUrl(subject?: string, referenceCode?: string): string {
  const base = 'https://wa.me/919822055100';
  const text = subject
    ? `Hello Sahyadri Crest Realty (Kedgaon & Ahilyanagar), I would like details regarding ${subject}${
        referenceCode ? ` (Ref: ${referenceCode})` : ''
      }.`
    : 'Hello Sahyadri Crest Realty, I would like to consult regarding a residential or commercial property in Kedgaon / Ahilyanagar.';
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function isSafeDisplayUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function calculateMonthlyMortgage(
  price: number,
  downPaymentPct: number,
  annualRatePct: number,
  years: number
): {
  loanAmount: number;
  monthlyPayment: number;
  totalInterest: number;
  totalPayment: number;
} {
  const principal = Math.max(0, price * (1 - downPaymentPct / 100));
  const monthlyRate = annualRatePct / 100 / 12;
  const n = Math.max(1, years * 12);

  if (monthlyRate === 0) {
    const monthlyPayment = principal / n;
    return {
      loanAmount: principal,
      monthlyPayment,
      totalInterest: 0,
      totalPayment: principal,
    };
  }

  const factor = Math.pow(1 + monthlyRate, n);
  const monthlyPayment = (principal * (monthlyRate * factor)) / (factor - 1);
  const totalPayment = monthlyPayment * n;
  const totalInterest = Math.max(0, totalPayment - principal);

  return {
    loanAmount: principal,
    monthlyPayment,
    totalInterest,
    totalPayment,
  };
}
