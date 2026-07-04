import { DollarSign, Users, Hourglass, TriangleAlert, TrendingDown, CalendarClock } from "lucide-react";
import { StatCard } from "../../../_components/stat-card";
import { getMrr, getSubscriptionCounts, getChurnRate, getRevenueThisMonth } from "../../../../../lib/subscriptions/queries";

export default async function RevenueMetricsPage() {
  const [mrr, counts, churnRate, revenueThisMonth] = await Promise.all([
    getMrr(),
    getSubscriptionCounts(),
    getChurnRate(),
    getRevenueThisMonth(),
  ]);

  const currencyFormatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <StatCard label="Monthly Recurring Revenue" value={currencyFormatter.format(mrr)} icon={DollarSign} accent />
      <StatCard label="Active Customers" value={counts.active} icon={Users} />
      <StatCard label="Trial Customers" value={counts.trial} icon={Hourglass} />
      <StatCard label="Past Due Customers" value={counts.pastDue} icon={TriangleAlert} />
      <StatCard label="Churn Rate" value={`${(churnRate * 100).toFixed(1)}%`} icon={TrendingDown} />
      <StatCard label="Revenue This Month" value={currencyFormatter.format(revenueThisMonth)} icon={CalendarClock} />
    </div>
  );
}
