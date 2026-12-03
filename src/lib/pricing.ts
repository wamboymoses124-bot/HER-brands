export function discountAmount(input: {
  type: "percent" | "fixed";
  value: number;
  productSubtotalCents: number;
  minSubtotalCents: number;
}) {
  if (input.productSubtotalCents < input.minSubtotalCents) return 0;
  if (input.type === "percent") {
    const percent = Math.min(100, Math.max(0, input.value));
    return Math.round((input.productSubtotalCents * percent) / 100);
  }
  return Math.min(input.productSubtotalCents, Math.max(0, input.value));
}

export function assertNoCashRedemption(cashRedeemable: boolean) {
  if (cashRedeemable) {
    throw new Error("Loyalty points cannot be redeemed for cash.");
  }
}
