import { formatAmount } from './stellar.js';

const NAMES = { XLM: 'lumens', USDC: 'U S D C', EURC: 'E U R C' };

export const PHRASES = {
  en: {
    label: 'English',
    paid: (amount, asset) => `Payment received. ${amount} ${asset}.`,
    warn: () => 'Warning. Unknown token received. Do not release goods.',
  },
  pcm: {
    label: 'Naija Pidgin',
    paid: (amount, asset) => `Money don enter. ${amount} ${asset}.`,
    warn: () => 'Abeg hold on. Dis token no be correct one. No give am goods.',
  },
};

export function announcement(payment, lang = 'en') {
  const phrases = PHRASES[lang] ?? PHRASES.en;
  if (!payment.trusted) return phrases.warn();
  return phrases.paid(formatAmount(payment.amount), NAMES[payment.code]);
}
