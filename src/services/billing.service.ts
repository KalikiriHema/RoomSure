/**
 * Calculates pro-rata rent for mid-month joiners.
 * Formula: Math.ceil((monthlyRent / daysInMonth) * remainingDaysInclusive)
 */
export function calculateProRataRent(monthlyRent: number, joinDate: Date): {
  proRataAmount: number;
  remainingDays: number;
  daysInMonth: number;
} {
  const year = joinDate.getFullYear();
  const month = joinDate.getMonth(); // 0-indexed
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayOfMonth = joinDate.getDate();

  const remainingDays = daysInMonth - dayOfMonth + 1;
  if (dayOfMonth === 1) {
    return { proRataAmount: monthlyRent, remainingDays: daysInMonth, daysInMonth };
  }

  const proRataAmount = Math.ceil((monthlyRent / daysInMonth) * remainingDays);
  return { proRataAmount, remainingDays, daysInMonth };
}

/**
 * Calculates the lock-in end date given a join date and lock-in months.
 */
export function calculateLockInEndDate(
  joinDate: Date,
  lockInMonths: number
): Date | null {
  if (lockInMonths <= 0) return null;
  const endDate = new Date(joinDate);
  endDate.setMonth(endDate.getMonth() + lockInMonths);
  return endDate;
}

/**
 * Formats a YYYY-MM billing month key from a Date.
 */
export function formatBillingMonth(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}
