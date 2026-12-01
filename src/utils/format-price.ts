export const formatPrice = ({ amount, locale }: { amount: number; locale: string }): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(amount);
