/** The sort select's value, `price-desc`, as the `sort` and `direction` the address uses. Anything else gives nothing. */
export const splitOrder = ({ order }: { order: string }): { sort?: string; direction?: string } => {
  const [sort, direction, ...rest] = order.split('-');
  return sort && direction && rest.length === 0 ? { sort, direction } : {};
};
