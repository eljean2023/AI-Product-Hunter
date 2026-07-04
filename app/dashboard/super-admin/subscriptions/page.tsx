import { redirect } from "next/navigation";

export default function SubscriptionsIndexPage() {
  redirect("/dashboard/super-admin/subscriptions/plans");
}
