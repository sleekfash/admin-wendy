export type OrderPaymentAmountsInput = {
  amount_paid_cents: number;
  due_now_cents: number;
  balance_cents: number;
};

export function getOrderPaymentAmounts(order: OrderPaymentAmountsInput) {
  const isUnpaid = order.amount_paid_cents === 0;
  return {
    dueNowCents: isUnpaid ? order.due_now_cents : order.balance_cents,
    balanceLaterCents: isUnpaid ? order.balance_cents : 0,
  };
}
