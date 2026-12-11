import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  calculateProRataRent,
  calculateLockInEndDate,
  formatBillingMonth,
} from "../billing.service";
import { hasPermission } from "../../lib/permissions";

describe("billing.service", () => {
  describe("calculateProRataRent", () => {
    it("returns full monthlyRent when joining on the 1st of the month", () => {
      const result = calculateProRataRent(15000, new Date(2025, 3, 1)); // April 1, 2025 (30 days)
      assert.deepEqual(result, {
        proRataAmount: 15000,
        remainingDays: 30,
        daysInMonth: 30,
      });
    });

    it("calculates pro-rata rent with Math.ceil for mid-month joiners", () => {
      // April 16, 2025: 30 - 16 + 1 = 15 remaining days
      const evenResult = calculateProRataRent(15000, new Date(2025, 3, 16));
      assert.deepEqual(evenResult, {
        proRataAmount: 7500,
        remainingDays: 15,
        daysInMonth: 30,
      });

      // March 16, 2025 (31 days): 31 - 16 + 1 = 16 remaining days
      // Math.ceil((10000 / 31) * 16) = Math.ceil(5161.2903...) = 5162
      const ceilResult = calculateProRataRent(10000, new Date(2025, 2, 16));
      assert.deepEqual(ceilResult, {
        proRataAmount: 5162,
        remainingDays: 16,
        daysInMonth: 31,
      });
    });

    it("handles joining on the last day of the month", () => {
      const result = calculateProRataRent(31000, new Date(2025, 0, 31)); // Jan 31, 2025
      assert.deepEqual(result, {
        proRataAmount: 1000,
        remainingDays: 1,
        daysInMonth: 31,
      });
    });

    it("handles leap year vs non-leap year February", () => {
      const leap = calculateProRataRent(29000, new Date(2024, 1, 1));
      assert.equal(leap.daysInMonth, 29);

      const nonLeap = calculateProRataRent(28000, new Date(2025, 1, 1));
      assert.equal(nonLeap.daysInMonth, 28);
    });
  });

  describe("calculateLockInEndDate", () => {
    it("returns null when lockInMonths is 0 or negative", () => {
      const joinDate = new Date(2025, 0, 15);
      assert.equal(calculateLockInEndDate(joinDate, 0), null);
      assert.equal(calculateLockInEndDate(joinDate, -3), null);
    });

    it("adds lockInMonths without mutating the original joinDate", () => {
      const joinDate = new Date(2025, 0, 15);
      const endDate = calculateLockInEndDate(joinDate, 6);
      assert.ok(endDate instanceof Date);
      assert.equal(endDate.getFullYear(), 2025);
      assert.equal(endDate.getMonth(), 6); // July (0-indexed)
      assert.equal(endDate.getDate(), 15);
      assert.equal(joinDate.getMonth(), 0);
    });
  });

  describe("formatBillingMonth", () => {
    it("formats single-digit months with leading zero", () => {
      assert.equal(formatBillingMonth(new Date(2025, 0, 5)), "2025-01");
      assert.equal(formatBillingMonth(new Date(2025, 8, 20)), "2025-09");
    });

    it("formats double-digit months", () => {
      assert.equal(formatBillingMonth(new Date(2025, 11, 1)), "2025-12");
    });
  });
});

describe("permissions", () => {
  it("grants expected permissions and denies others per role", () => {
    assert.equal(hasPermission("SUPER_ADMIN", "platform:pricing:write"), true);
    assert.equal(hasPermission("SUPER_ADMIN", "audit:read"), true);
    assert.equal(hasPermission("SUPER_ADMIN", "booking:create"), false);

    assert.equal(hasPermission("OWNER", "property:create"), true);
    assert.equal(hasPermission("OWNER", "property:moderate_any"), false);

    assert.equal(hasPermission("WARDEN", "media:capture_live"), true);
    assert.equal(hasPermission("WARDEN", "property:create"), false);

    assert.equal(hasPermission("SEEKER", "booking:create"), true);
    assert.equal(hasPermission("SEEKER", "rent:mark_cash_manual"), false);
  });
});
