import { describe, expect, it } from 'vitest';
import { addMoney, currencyCode, money } from './index.js';

describe('money', () => {
  it('adds values without floating-point loss', () => {
    const usd = currencyCode('usd');
    expect(addMoney(money(10n, usd), money(20n, usd))).toEqual(money(30n, usd));
  });

  it('rejects mixed currencies', () => {
    expect(() => addMoney(money(10n, currencyCode('USD')), money(10n, currencyCode('EUR')))).toThrow(
      'Cannot add USD and EUR',
    );
  });
});

