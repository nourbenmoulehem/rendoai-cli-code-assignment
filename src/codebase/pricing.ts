export type PlanName = "free" | "basic" | "pro" | "enterprise";

export interface Plan {
  name: PlanName;
  monthlyPrice: number;
  maxReservations: number;
  supportPriority: "standard" | "priority" | "dedicated";
  features: string[];
}

export interface Discount {
  code: string;
  percent: number;
  expiresAt: Date;
  usageLimit: number;
  usedCount: number;
}

const plans: Record<PlanName, Plan> = {
  free: {
    name: "free",
    monthlyPrice: 0,
    maxReservations: 3,
    supportPriority: "standard",
    features: ["basic reservations", "email notifications"],
  },
  basic: {
    name: "basic",
    monthlyPrice: 19,
    maxReservations: 20,
    supportPriority: "standard",
    features: ["basic reservations", "email notifications", "cancellation support"],
  },
  pro: {
    name: "pro",
    monthlyPrice: 49,
    maxReservations: 100,
    supportPriority: "priority",
    features: ["all basic features", "recurring reservations", "analytics", "priority support"],
  },
  enterprise: {
    name: "enterprise",
    monthlyPrice: 199,
    maxReservations: Infinity,
    supportPriority: "dedicated",
    features: ["all pro features", "custom integrations", "SLA guarantee", "dedicated agent"],
  },
};

const discounts: Discount[] = [];

export function getPlan(name: PlanName): Plan {
  return plans[name];
}

export function getAllPlans(): Plan[] {
  return Object.values(plans);
}

export function calculatePrice(planName: PlanName, months: number, discountCode?: string): number {
  const plan = plans[planName];
  let total = plan.monthlyPrice * months;

  if (discountCode) {
    const discount = discounts.find(
      (d) => d.code === discountCode && d.expiresAt > new Date() && d.usedCount < d.usageLimit
    );
    if (discount) {
      total = total * (1 - discount.percent / 100);
      discount.usedCount++;
    }
  }

  return parseFloat(total.toFixed(2));
}

export function addDiscount(code: string, percent: number, expiresAt: Date, usageLimit: number): Discount {
  if (percent <= 0 || percent > 100) {
    throw new Error("Discount percent must be between 1 and 100");
  }
  const discount: Discount = { code, percent, expiresAt, usageLimit, usedCount: 0 };
  discounts.push(discount);
  return discount;
}

export function isWithinPlanLimits(planName: PlanName, reservationCount: number): boolean {
  return reservationCount < plans[planName].maxReservations;
}
