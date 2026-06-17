import { redirect } from "next/navigation";

type SubscriptionsRedirectProps = {
  searchParams: Promise<{
    checkout?: string;
    error?: string;
  }>;
};

export default async function SubscriptionsRedirect({
  searchParams,
}: SubscriptionsRedirectProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  if (params.checkout) {
    query.set("checkout", params.checkout);
  }

  if (params.error) {
    query.set("error", params.error);
  }

  redirect(`/dashboard/subscriptions${query.size ? `?${query.toString()}` : ""}`);
}
