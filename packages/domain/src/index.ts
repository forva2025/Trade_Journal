export type CurrencyCode = string & { readonly __brand: 'CurrencyCode' };

export interface Money {
  readonly minorUnits: bigint;
  readonly currency: CurrencyCode;
}

export function currencyCode(value: string): CurrencyCode {
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    throw new Error(`Invalid ISO-4217 currency code: ${value}`);
  }
  return normalized as CurrencyCode;
}

export function money(minorUnits: bigint, currency: CurrencyCode): Money {
  return Object.freeze({ minorUnits, currency });
}

export function addMoney(left: Money, right: Money): Money {
  if (left.currency !== right.currency) {
    throw new Error(`Cannot add ${left.currency} and ${right.currency}`);
  }
  return money(left.minorUnits + right.minorUnits, left.currency);
}

