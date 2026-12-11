/**
 * Calculates an instant split between the Platform (developers/owners of Roomsure)
 * and the Property Owner's Razorpay Route Linked Account.
 *
 * @param grossAmountPaise Total payment amount in paise (e.g. ₹8,500 = 850000)
 * @param commissionBps Platform commission in basis points (e.g. 500 = 5.00%)
 */
export function calculateInstantSplit(
  grossAmountPaise: number,
  commissionBps: number
): {
  grossAmountPaise: number;
  platformSharePaise: number;
  ownerSharePaise: number;
} {
  if (grossAmountPaise < 0 || commissionBps < 0 || commissionBps > 10000) {
    throw new Error("Invalid amount or commission basis points.");
  }

  const platformSharePaise = Math.round((grossAmountPaise * commissionBps) / 10000);
  const ownerSharePaise = grossAmountPaise - platformSharePaise;

  return {
    grossAmountPaise,
    platformSharePaise,
    ownerSharePaise,
  };
}
